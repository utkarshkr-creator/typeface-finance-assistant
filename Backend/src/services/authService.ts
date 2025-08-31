import { prisma } from "../config/prisma";
import { hashPassword, verifyPassword } from "../utils/password";
import { signToken } from "../utils/jwt";
import axios from "axios";

function buildAuthResponse(user: { id: number; name: string | null; email: string; avatar: string | null }) {
  return {
    token: signToken(user.id),
    userId: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    },
  };
}

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI; // MUST match your Google console redirect URI exactly

// GitHub OAuth configuration
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_REDIRECT_URI = process.env.GITHUB_REDIRECT_URI; // optional but recommended; must match GitHub app callback URL if provided

function ensureEnv(...pairs: Array<[string, string | undefined]>) {
  const missing = pairs.filter(([k, v]) => !v).map(([k]) => k);
  if (missing.length) {
    throw new Error(`Missing required OAuth environment variables: ${missing.join(', ')}`);
  }
}

export async function register(name: string, email: string, password: string) {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("User already exists");
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ 
    data: { 
      name,
      email, 
      passwordHash,
      provider: 'local' 
    } 
  });
  
  return buildAuthResponse(user);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    throw new Error("Invalid credentials");
  }

  // Check if user registered with OAuth
  if (user.provider !== 'local' || !user.passwordHash) {
    throw new Error(`Please login with ${user.provider}`);
  }

  if (!(await verifyPassword(password, user.passwordHash))) {
    throw new Error("Invalid credentials");
  }
  return buildAuthResponse(user);
}

export async function googleLogin(code: string, codeVerifier?: string) {
  try {
    ensureEnv(['GOOGLE_CLIENT_ID', GOOGLE_CLIENT_ID], ['GOOGLE_CLIENT_SECRET', GOOGLE_CLIENT_SECRET], ['GOOGLE_REDIRECT_URI', GOOGLE_REDIRECT_URI]);

    const params = new URLSearchParams();
    params.append('code', code);
    params.append('client_id', GOOGLE_CLIENT_ID as string);
    params.append('client_secret', GOOGLE_CLIENT_SECRET as string);
    params.append('redirect_uri', GOOGLE_REDIRECT_URI as string);
    params.append('grant_type', 'authorization_code');
    if (codeVerifier) params.append('code_verifier', codeVerifier);

    const tokenResponse = await axios.post(
      'https://oauth2.googleapis.com/token',
      params,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token } = tokenResponse.data;

    // Get user info from Google
    const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const { id: googleId, email, name, picture } = userResponse.data;

    // Find or create user
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { 
            provider: 'google',
            providerId: googleId 
          }
        ]
      }
    });

    if (user) {
      // Update user info if logging in with Google
      if (user.provider === 'local') {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            provider: 'google',
            providerId: googleId,
            name: name || user.name,
            avatar: picture || user.avatar,
          }
        });
      }
    } else {
      // Create new user
      user = await prisma.user.create({
        data: {
          email,
          provider: 'google',
          providerId: googleId,
          name,
          avatar: picture,
        }
      });
    }
    console.log(user)
    return buildAuthResponse(user);
  } catch (error: any) {
    console.error('Google login error:', error?.response?.data || error?.message || error);
    const desc = error?.response?.data?.error_description || error?.message || 'Failed to authenticate with Google';
    throw new Error(desc);
  }
}

export async function githubLogin(code: string) {
  try {
    ensureEnv(
      ['GITHUB_CLIENT_ID', GITHUB_CLIENT_ID], 
      ['GITHUB_CLIENT_SECRET', GITHUB_CLIENT_SECRET],
      ['GITHUB_REDIRECT_URI', GITHUB_REDIRECT_URI] // Make this required
    );

    const tokenPayload = {
      client_id: GITHUB_CLIENT_ID as string,
      client_secret: GITHUB_CLIENT_SECRET as string,
      code,
      redirect_uri: GITHUB_REDIRECT_URI as string, // Always include this
    };
    
    console.log('GitHub token request:', {
      url: 'https://github.com/login/oauth/access_token',
      payload: { ...tokenPayload, client_secret: '[HIDDEN]' }
    });
    
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      tokenPayload,
      { 
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        } 
      }
    );
    
    console.log('GitHub token response:', tokenResponse.data);
    
    // Check for OAuth errors
    if (tokenResponse.data.error) {
      console.error('GitHub OAuth error:', tokenResponse.data);
      throw new Error(`GitHub OAuth error: ${tokenResponse.data.error_description || tokenResponse.data.error}`);
    }
    
    const { access_token, token_type = 'Bearer' } = tokenResponse.data;
    
    if (!access_token) {
      throw new Error('No access token received from GitHub');
    }

    // Get user info
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { 
        'Authorization': `${token_type} ${access_token}`,
        'Accept': 'application/vnd.github.v3+json'
      },
    });

    let primaryEmail = userResponse.data?.email || '';
    
    // Get emails if not public
    if (!primaryEmail) {
      try {
        const emailResponse = await axios.get('https://api.github.com/user/emails', {
          headers: { 
            'Authorization': `${token_type} ${access_token}`,
            'Accept': 'application/vnd.github.v3+json'
          },
        });
        
        const emails: any[] = emailResponse.data || [];
        const primary = emails.find((e) => e.primary && e.verified)?.email;
        const anyVerified = emails.find((e) => e.verified)?.email;
        primaryEmail = primary || anyVerified || emails[0]?.email || '';
      } catch (emailError) {
        console.warn('Could not fetch GitHub emails:', emailError);
      }
    }

    if (!primaryEmail) {
      throw new Error('No email available from GitHub. Please ensure your GitHub account has a verified email address and the OAuth app has "user:email" scope.');
    }

    const { id: githubId, name, avatar_url } = userResponse.data;

    // Rest of your user creation/update logic...
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: primaryEmail },
          { 
            provider: 'github',
            providerId: githubId.toString() 
          }
        ]
      }
    });

    if (user) {
      if (user.provider === 'local') {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            provider: 'github',
            providerId: githubId.toString(),
            name: name || user.name,
            avatar: avatar_url || user.avatar,
          }
        });
      }
    } else {
      user = await prisma.user.create({
        data: {
          email: primaryEmail,
          provider: 'github',
          providerId: githubId.toString(),
          name: name || 'GitHub User',
          avatar: avatar_url,
        }
      });
    }
    
    return buildAuthResponse(user);
    
  } catch (error: any) {
    console.error('GitHub login error details:', {
      message: error?.message,
      response: error?.response?.data,
      status: error?.response?.status
    });
    
    const errorMessage = error?.response?.data?.error_description || 
                        error?.response?.data?.message || 
                        error?.message || 
                        'Failed to authenticate with GitHub';
    
    throw new Error(errorMessage);
  }
}