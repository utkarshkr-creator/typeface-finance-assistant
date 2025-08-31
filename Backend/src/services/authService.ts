import { prisma } from "../config/prisma";
import { hashPassword, verifyPassword } from "../utils/password";
import { signToken } from "../utils/jwt";
import axios from "axios";

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/login";

// GitHub OAuth configuration
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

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
  
  return { 
    token: signToken(user.id), 
    userId: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar
    }
  };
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

  return { 
    token: signToken(user.id), 
    userId: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar
    }
  };
}

export async function googleLogin(code: string) {
  try {
    // Exchange code for access token
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
    });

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

    return { 
      token: signToken(user.id), 
      userId: user.id 
    };
  } catch (error) {
    console.error('Google login error:', error);
    throw new Error('Failed to authenticate with Google');
  }
}

export async function githubLogin(code: string) {
  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: 'application/json' },
      }
    );

    const { access_token } = tokenResponse.data;

    // Get user info from GitHub
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    // Get user email (might be private)
    const emailResponse = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const emails = emailResponse.data;
    const primaryEmail = emails.find((e: any) => e.primary)?.email || emails[0]?.email;
    
    const { id: githubId, name, avatar_url } = userResponse.data;

    if (!primaryEmail) {
      throw new Error('No email found in GitHub account');
    }

    // Find or create user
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
      // Update user info if logging in with GitHub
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
      // Create new user
      user = await prisma.user.create({
        data: {
          email: primaryEmail,
          provider: 'github',
          providerId: githubId.toString(),
          name,
          avatar: avatar_url,
        }
      });
    }

    return { 
      token: signToken(user.id), 
      userId: user.id 
    };
  } catch (error) {
    console.error('GitHub login error:', error);
    throw new Error('Failed to authenticate with GitHub');
  }
}