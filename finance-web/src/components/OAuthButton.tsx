import { FC } from 'react';

interface OAuthButtonProps {
  provider: string;
  icon: string;
  onClick: () => void;
}

export const OAuthButton: FC<OAuthButtonProps> = ({ provider, icon, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3 px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 transition"
    >
      <img src={icon} alt={provider} className="w-5 h-5" />
      <span className="text-gray-700">Continue with {provider}</span>
    </button>
  );
};