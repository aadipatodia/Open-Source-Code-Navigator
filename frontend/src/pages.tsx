// Page components — one per route (Home, Explore, Issues, Analyze, Chat, Login, Signup).
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { GitHub, LaunchRounded, RefreshRounded } from '@mui/icons-material';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';

import { brand, fonts, palette } from './theme';
import { useAppData, CHAT_HISTORY_LIMIT } from './context/AppDataContext';
import { useAuth } from './context/AuthContext';
import { SectionHeader } from './ui';
import { BlazeMark } from './components/TrailNav';
import { FileItem } from './types';
import RepositoryInput from './components/RepositoryInput';
import FileExplorer from './components/FileExplorer';
import CodebaseAnalysis from './components/CodebaseAnalysis';
import CodeInput from './components/CodeInput';
import IssueFinder from './components/IssueFinder';
import ChatComponent from './components/ChatComponent';

/** The route to a first contribution. It really is a sequence, so it is numbered. */
const ROUTE = [
  {
    title: 'Find an issue',
    body: 'Search good first issues by the languages and tools you already know.',
    to: '/issues',
    action: 'Find an issue',
  },
  {
    title: 'Explore the project',
    body: 'Open the repository and read the files around the issue before you change anything.',
    to: '/explore',
    action: 'Open a repository',
  },
  {
    title: 'Get a contribution plan',
    body: 'Pick an issue and Code Scout reads the real files, then writes the steps from setup to pull request.',
    to: '/issues',
    action: 'Choose an issue',
  },
  {
    title: 'Check your change',
    body: 'Paste your code for a plain explanation and a review for bugs and security problems.',
    to: '/analyze',
    action: 'Check code',
  },
];

const CHAT_SUGGESTIONS = [
  'How do I open my first pull request on GitHub?',
  'Explain how a React useEffect hook works in 3 sentences.',
  "What does 'rebase vs merge' actually mean?",
  'Give me a learning roadmap for contributing to Python libraries.',
];

/** Home: the numbered route, with recent code checks beside it. */
export function HomePage() {
  const { recentAnalyses } = useAppData();
  const { user } = useAuth();
  const firstName = (user?.name || '').split(' ')[0];

  return (
    <Box>
      <SectionHeader
        title="Your first contribution, in four stops"
        subtitle={`${firstName ? `Hi ${firstName}. ` : ''}Start at the top, or go straight to any stop.`}
      />

      <Box
        sx={{
          mt: { xs: 4, md: 5 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
          gap: { xs: 5, lg: 8 },
          alignItems: 'start',
        }}
      >
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {ROUTE.map((stop, i) => (
            <Box
              component="li"
              key={stop.title}
              sx={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: '40px minmax(0, 1fr)',
                columnGap: { xs: 2, md: 3 },
                pb: i === ROUTE.length - 1 ? 0 : 4.5,
              }}
            >
              {i < ROUTE.length - 1 && (
                <Box
                  aria-hidden
                  sx={{ position: 'absolute', left: 19, top: 44, bottom: 4, borderLeft: `2px dashed ${palette.contourStrong}` }}
                />
              )}
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: i === 0 ? palette.blaze : palette.sheet,
                  border: `2px solid ${i === 0 ? palette.ink : palette.contourStrong}`,
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  color: palette.ink,
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {i + 1}
              </Box>
              <Box sx={{ pt: 0.25 }}>
                <Typography
                  component="h2"
                  sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.45rem', lineHeight: 1.2 }}
                >
                  {stop.title}
                </Typography>
                <Typography sx={{ color: palette.moss, mt: 0.75, maxWidth: 560 }}>{stop.body}</Typography>
                <Button
                  component={RouterLink}
                  to={stop.to}
                  variant={i === 0 ? 'contained' : 'outlined'}
                  size="small"
                  sx={{ mt: 1.75 }}
                >
                  {stop.action}
                </Button>
              </Box>
            </Box>
          ))}
        </Box>

        <Box component="aside" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper sx={{ p: 2.5 }}>
            <Typography component="h2" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.2rem' }}>
              Recent code checks
            </Typography>
            {recentAnalyses.length === 0 ? (
              <Typography variant="body2" sx={{ color: palette.moss, mt: 1 }}>
                Code you check on the Check code page will be listed here.
              </Typography>
            ) : (
              <Stack spacing={1.25} sx={{ mt: 1.5 }}>
                {recentAnalyses.map((item) => (
                  <Typography
                    key={item.id}
                    variant="body2"
                    noWrap
                    sx={{ borderLeft: `3px solid ${palette.contour}`, pl: 1.25 }}
                  >
                    {item.preview || 'Untitled snippet'}
                  </Typography>
                ))}
              </Stack>
            )}
          </Paper>
          <Box sx={{ px: 0.5 }}>
            <Typography sx={{ fontWeight: 700 }}>Stuck on something?</Typography>
            <Typography variant="body2" sx={{ color: palette.moss, mt: 0.5 }}>
              Ask any programming or open-source question.
            </Typography>
            <Button component={RouterLink} to="/chat" variant="text" sx={{ mt: 0.5, ml: -2 }}>
              Ask a question
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/** Recursively count file nodes in a tree (excludes directories). */
function countFiles(items: FileItem[]): number {
  return items.reduce(
    (total, item) => total + (item.type === 'directory' ? countFiles(item.children || []) : 1),
    0
  );
}

/** Repository explorer — URL input, file tree, and code viewer side-by-side. */
export function ExplorePage() {
  const {
    repoUrl,
    repoStructure,
    repoLoading,
    repoError,
    selectedFile,
    fileContent,
    fileLoading,
    loadRepository,
    selectFile,
    openGuideForRepo,
    guideLoading,
  } = useAppData();

  const repoLabel = repoUrl ? repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '') : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <SectionHeader
        title="Explore a project"
        subtitle="Paste a public GitHub repository link to browse its files and read the code."
      />
      <RepositoryInput
        onRepositorySelect={loadRepository}
        loading={repoLoading}
        error={repoError}
        defaultValue={repoUrl}
      />
      {repoLoading && !repoStructure && (
        <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
          <CircularProgress size={24} />
          <Typography sx={{ color: brand.textMuted }}>Downloading the repository and listing its files…</Typography>
        </Paper>
      )}
      {repoStructure && (
        <>
          <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <GitHub sx={{ color: palette.ink }} />
            <Typography sx={{ flex: 1, fontFamily: fonts.mono, fontWeight: 500, fontSize: '1rem', color: brand.text }} noWrap>
              {repoLabel}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                size="small"
                onClick={() => repoUrl && openGuideForRepo(repoUrl)}
                disabled={guideLoading}
              >
                Plan a contribution
              </Button>
              <Button variant="outlined" size="small" href={repoUrl || '#'} target="_blank" rel="noreferrer" startIcon={<LaunchRounded />}>
                GitHub
              </Button>
              <Button variant="text" size="small" onClick={() => repoUrl && loadRepository(repoUrl)} startIcon={<RefreshRounded />} disabled={repoLoading}>
                Refresh
              </Button>
            </Stack>
          </Paper>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '320px 1fr' },
              gap: 2,
              minHeight: 480,
            }}
          >
            <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <Stack direction="row" spacing={1} alignItems="baseline" sx={{ mb: 1 }}>
                <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.15rem' }}>Files</Typography>
                <Typography variant="body2" sx={{ ml: 'auto', color: palette.moss }}>
                  {countFiles(repoStructure)} files
                </Typography>
              </Stack>
              <FileExplorer structure={repoStructure} onFileSelect={selectFile} selectedFile={selectedFile} />
            </Paper>
            <Paper sx={{ minHeight: 360, overflow: 'hidden' }}>
              {fileLoading ? (
                <Box sx={{ display: 'grid', placeItems: 'center', height: '100%', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : selectedFile ? (
                <CodebaseAnalysis
                  content={fileContent}
                  language={selectedFile.name.split('.').pop() || 'plaintext'}
                  fileName={selectedFile.name}
                  filePath={selectedFile.path}
                />
              ) : (
                <Box sx={{ p: 4, color: brand.textMuted }}>
                  Choose a file on the left to read it here.
                </Box>
              )}
            </Paper>
          </Box>
        </>
      )}
    </Box>
  );
}

/** Issue finder — search by skills for good-first-issue tickets. */
export function IssuesPage() {
  const { issueGroups, issuesLoading, issuesError, findIssues, openGuideForIssue } = useAppData();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <SectionHeader
        title="Find an issue"
        subtitle="Search open good first issues by your skills, then open a step-by-step plan for one."
      />
      <IssueFinder
        onFindIssues={findIssues}
        onSelectIssue={openGuideForIssue}
        loading={issuesLoading}
        groups={issueGroups}
        error={issuesError}
      />
    </Box>
  );
}

/** Code analysis — paste a snippet for explanation and security review. */
export function AnalyzePage() {
  const { addAnalysis } = useAppData();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <SectionHeader
        title="Check code"
        subtitle="Paste a snippet to get a plain explanation and a review for bugs and security problems."
      />
      <CodeInput onAnalysisComplete={(preview) => addAnalysis(preview)} />
    </Box>
  );
}

/** AI chat — full-height conversation interface with the programming mentor. */
export function ChatPage() {
  const { chatMessages, chatLoading, chatTurns, askQuestion, clearChat } = useAppData();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: 'calc(100vh - 170px)', minHeight: 540 }}>
      <SectionHeader title="Ask" subtitle="Questions about programming and open source, answered." />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <ChatComponent
          onSendMessage={askQuestion}
          isLoading={chatLoading}
          messages={chatMessages}
          suggestedPrompts={CHAT_SUGGESTIONS}
          onClear={clearChat}
          historyUsed={chatTurns}
          historyLimit={CHAT_HISTORY_LIMIT}
        />
      </Box>
    </Box>
  );
}

/** Turn a Firebase auth error into a message a person can act on. */
function authErrorMessage(err: unknown, fallback: string): string {
  const code = (err as { code?: string } | null)?.code ?? '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return `Sign-in isn't enabled for ${window.location.hostname} yet. Add this domain under Firebase → Authentication → Settings → Authorized domains.`;
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is turned off in Firebase.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return err instanceof Error ? err.message : fallback;
  }
}

/** Shared login/signup form — mode prop switches between the two flows. */
function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const { user, login, signup, googleLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isLogin = mode === 'login';
  const isEmailLikelyValid = useMemo(() => email.trim().includes('@'), [email]);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) await login(email.trim(), password);
      else await signup(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(authErrorMessage(err, isLogin ? 'Login failed.' : 'Sign up failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const onGoogle = async () => {
    setError('');
    setGoogleSubmitting(true);
    try {
      await googleLogin();
      navigate('/');
    } catch (err) {
      setError(authErrorMessage(err, 'Google sign-in failed.'));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
        bgcolor: palette.sheet,
      }}
    >
      {/* Left: the field map. Contour lines are the one decorative moment in the app. */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'relative',
          overflow: 'hidden',
          bgcolor: palette.pine,
          color: '#FFFFFF',
          p: 6,
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <ContourMap />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <BlazeMark size={34} onDark />
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.6rem' }}>Code Scout</Typography>
        </Box>
        <Box sx={{ position: 'relative', maxWidth: 460 }}>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: '2.5rem', lineHeight: 1.12 }}>
            Find your way into any open-source codebase.
          </Typography>
          <Typography sx={{ mt: 2, fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.82)', lineHeight: 1.6 }}>
            Pick a beginner-friendly issue, read the files it touches, and get a plan written from the
            project's real code.
          </Typography>
        </Box>
      </Box>

      {/* Right: the form */}
      <Box sx={{ display: 'grid', placeItems: 'center', px: { xs: 2.5, sm: 4 }, py: 6 }}>
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.25, mb: 4 }}>
            <BlazeMark />
            <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.4rem' }}>Code Scout</Typography>
          </Box>
          <Typography component="h1" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '2rem', lineHeight: 1.15 }}>
            {isLogin ? 'Sign in' : 'Create your account'}
          </Typography>
          <Typography sx={{ color: palette.moss, mt: 1 }}>
            {isLogin ? 'Welcome back. Pick up where you left off.' : 'Free, and it takes a minute.'}
          </Typography>

          <Stack spacing={2.25} sx={{ mt: 4 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {isLogin && (
              <>
                <Button variant="outlined" fullWidth onClick={onGoogle} disabled={googleSubmitting} sx={{ minHeight: 46 }}>
                  {googleSubmitting ? <CircularProgress size={20} /> : 'Continue with Google'}
                </Button>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
                  <Typography variant="body2" sx={{ color: palette.lichen }}>
                    or use your email
                  </Typography>
                  <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
                </Stack>
              </>
            )}
            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  autoComplete="email"
                />
                <TextField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  fullWidth
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  helperText={isLogin ? undefined : 'At least 6 characters.'}
                />
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={submitting || !isEmailLikelyValid || !password}
                  sx={{ minHeight: 46 }}
                >
                  {submitting ? <CircularProgress size={20} sx={{ color: '#FFFFFF' }} /> : isLogin ? 'Sign in' : 'Create account'}
                </Button>
              </Stack>
            </Box>
            <Typography variant="body2" sx={{ color: palette.moss }}>
              {isLogin ? 'New to Code Scout? ' : 'Already have an account? '}
              <Box
                component={RouterLink}
                to={isLogin ? '/signup' : '/login'}
                sx={{ color: palette.lake, fontWeight: 700, textUnderlineOffset: 3 }}
              >
                {isLogin ? 'Create an account' : 'Sign in'}
              </Box>
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

/** Topographic contour lines, drawn once from fixed numbers so they look the same every load. */
function ContourMap() {
  const rings = Array.from({ length: 11 }, (_, k) => {
    const r = 60 + k * 46;
    const points = Array.from({ length: 73 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const wobble = 1 + 0.08 * Math.sin(3 * a + k * 0.7) + 0.05 * Math.cos(5 * a - k * 0.4);
      return `${(560 + Math.cos(a) * r * wobble * 1.25).toFixed(1)},${(470 + Math.sin(a) * r * wobble).toFixed(1)}`;
    });
    return `M${points.join('L')}Z`;
  });
  return (
    <Box
      component="svg"
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      {rings.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#FFFFFF" strokeOpacity={i % 4 === 0 ? 0.22 : 0.1} strokeWidth={i % 4 === 0 ? 1.4 : 1} />
      ))}
      <rect x="548" y="452" width="12" height="26" rx="3" fill={palette.blaze} />
    </Box>
  );
}

export function LoginPage() {
  return <AuthPage mode="login" />;
}

export function SignupPage() {
  return <AuthPage mode="signup" />;
}
