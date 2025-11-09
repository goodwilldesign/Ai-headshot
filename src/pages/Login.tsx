import { useState } from 'react';
import { Camera, Eye, EyeOff, AlertCircle, Loader2, Upload, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { signIn, signUp, signInWithGoogle, signInWithLinkedIn, resetPassword } = useAuth();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearProfileImage = () => {
    setProfileImage(null);
    setProfileImagePreview(null);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isForgotPassword) {
        console.log('Requesting password reset for:', email);
        const { error } = await resetPassword(email);
        if (error) {
          console.error('Reset password error:', error);
          setError(`Failed to send reset email: ${error.message}`);
        } else {
          console.log('Reset email sent successfully');
          setSuccess('If an account exists with this email, you will receive a password reset link. Please check your email (including spam folder).');
          setEmail('');
        }
      } else {
        if (isSignUp) {
          if (!fullName.trim()) {
            setError('Please enter your full name');
            setLoading(false);
            return;
          }
          const { error } = await signUp(email, password, fullName, profileImage);
          if (error) {
            setError(error.message);
          }
        } else {
          const { error } = await signIn(email, password);
          if (error) {
            setError(error.message);
          }
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleLinkedInSignIn = async () => {
    setError(null);
    setLoading(true);
    const { error } = await signInWithLinkedIn();
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:flex-1 bg-gray-200 items-center justify-center p-8 xl:p-12 overflow-hidden">
        <div className="grid grid-cols-3 gap-3 xl:gap-4 w-full max-w-3xl h-[750px]">
          <div className="overflow-hidden h-full">
            <div className="animate-scroll-slow space-y-3 xl:space-y-4">
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="overflow-hidden h-full">
            <div className="animate-scroll-medium space-y-3 xl:space-y-4">
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1687675/pexels-photo-1687675.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1687675/pexels-photo-1687675.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="overflow-hidden h-full">
            <div className="animate-scroll-fast space-y-3 xl:space-y-4">
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-300 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1024311/pexels-photo-1024311.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-gray-300 rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1024311/pexels-photo-1024311.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden border-4 border-blue-400">
                <img
                  src="https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt="Professional headshot"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <Camera className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">HeadshotGenius</h1>
            </div>

            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                {isForgotPassword ? 'Reset Password' : isSignUp ? 'Create Account' : 'Sign In'}
              </h2>
              <p className="text-sm sm:text-base text-gray-500">
                {isForgotPassword
                  ? 'Enter your email to receive a reset link'
                  : isSignUp
                  ? 'Sign up to start creating professional headshots'
                  : 'Welcome back! Sign in to continue'}
              </p>
            </div>

            {error && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 sm:gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium text-sm">Error</p>
                  <p className="text-red-600 text-sm mt-0.5">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 transition-colors text-xl leading-none"
                >
                  ×
                </button>
              </div>
            )}

            {success && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-blue-800 font-medium text-sm">Success</p>
                  <p className="text-blue-700 text-sm mt-0.5">{success}</p>
                </div>
                <button
                  onClick={() => setSuccess(null)}
                  className="text-blue-400 hover:text-blue-600 transition-colors text-xl leading-none"
                >
                  ×
                </button>
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-4 sm:space-y-5 mb-5 sm:mb-6">
              {isSignUp && (
                <div>
                  <label htmlFor="fullName" className="block text-sm text-gray-500 mb-2">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={loading}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                    placeholder="John Doe"
                  />
                </div>
              )}

              {isSignUp && (
                <div>
                  <label className="block text-sm text-gray-500 mb-2">
                    Profile Picture (Optional)
                  </label>
                  <div className="flex items-center gap-4">
                    {profileImagePreview ? (
                      <div className="relative">
                        <img
                          src={profileImagePreview}
                          alt="Profile preview"
                          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={clearProfileImage}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <label className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={loading}
                        className="hidden"
                      />
                      <div className="cursor-pointer px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium">
                        <Upload className="w-4 h-4" />
                        <span>Upload Image</span>
                      </div>
                    </label>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Max size: 5MB</p>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm text-gray-500 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                  placeholder="hellomanjurul@gmail.com"
                />
              </div>

              {!isForgotPassword && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm text-gray-500">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(true);
                        setError(null);
                        setSuccess(null);
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      minLength={6}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-10 sm:pr-12 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 sm:py-3.5 text-sm sm:text-base rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Please wait...</span>
                  </>
                ) : (
                  <span>{isForgotPassword ? 'Send Reset Link' : isSignUp ? 'Create Account' : 'Sign in'}</span>
                )}
              </button>
            </form>

            {!isForgotPassword && (
              <>
                <div className="relative mb-5 sm:mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-400">or Sign in with</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mb-5 sm:mb-6">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Sign in with Google</span>
                  </button>

                  <button
                    onClick={handleLinkedInSignIn}
                    disabled={loading}
                    className="flex items-center justify-center px-4 py-2.5 sm:py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </button>
                </div>

                <div className="text-center">
                  <span className="text-gray-500 text-sm">{isSignUp ? 'Already have an account? ' : "Don't have an account? "}</span>
                  <button
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setError(null);
                      setSuccess(null);
                      setFullName('');
                      setProfileImage(null);
                      setProfileImagePreview(null);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                  >
                    {isSignUp ? 'Sign in' : 'Sign up'}
                  </button>
                </div>
              </>
            )}

            {isForgotPassword && (
              <div className="text-center">
                <button
                  onClick={() => {
                    setIsForgotPassword(false);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold transition-colors"
                >
                  Back to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
