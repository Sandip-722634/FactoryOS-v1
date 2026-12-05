
import { useState, type FormEvent } from 'react';
import {
    Factory,
    LockKeyhole,
    UserRound,
    Eye,
    EyeOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(username.trim(), password);
            navigate('/', { replace: true });
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Login failed. Try again.',
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
                <div className="mb-8 flex flex-col items-center text-center">
                    <div className="mb-4 rounded-2xl bg-blue-600 p-4 text-white">
                        <Factory size={34} />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        FactoryOS
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Industrial Intelligence Platform
                    </p>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-white">
                        Welcome back
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Sign in to access your factory dashboard.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                            Username
                        </label>

                        <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3">
                            <UserRound size={18} className="text-slate-400" />

                            <input
                                type="text"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                placeholder="Enter your username"
                                autoComplete="username"
                                required
                                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                            Password
                        </label>

                        <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3">
                            <LockKeyhole size={18} className="text-slate-400" />

                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="text-slate-400 hover:text-white"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                        >
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Signing in...' : 'Sign in to FactoryOS'}
                    </button>
                </form>

                <p className="mt-8 text-center text-xs text-slate-500">
                    FactoryOS Industrial Intelligence · Authorized access only
                </p>
            </div>
        </main>
    );
}

export default LoginPage;
