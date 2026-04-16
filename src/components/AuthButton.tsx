interface AuthButtonProps {
  isAuthenticated: boolean;
  isLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AuthButton({ isAuthenticated, isLoading, onSignIn, onSignOut }: AuthButtonProps) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        認証中...
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-sm text-emerald-700 font-medium">
          <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" />
          Google連携済み
        </span>
        <button
          onClick={onSignOut}
          className="text-xs text-gray-400 hover:text-gray-600 underline"
        >
          解除
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onSignIn}
      className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-colors"
    >
      <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
      Googleアカウントで連携する
    </button>
  );
}
