// Page components — one per route (Home, Explore, Issues, Analyze, Chat, Login, Signup).
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  AccountTreeOutlined,
  ArrowUpwardRounded,
  AutoAwesomeOutlined,
  CheckCircleRounded,
  ChevronRightRounded,
  FactCheckOutlined,
  GitHub,
  LaunchRounded,
  ManageSearchOutlined,
  RefreshRounded,
} from '@mui/icons-material';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';

import { brand, fonts, palette } from './theme';
import { useAppData, CHAT_HISTORY_LIMIT } from './context/AppDataContext';
import { useAuth } from './context/AuthContext';
import { SectionHeader } from './ui';
import { Logo } from './components/AppNav';
import { FileItem } from './types';
import RepositoryInput from './components/RepositoryInput';
import FileExplorer from './components/FileExplorer';
import CodebaseAnalysis from './components/CodebaseAnalysis';
import CodeInput from './components/CodeInput';
import IssueFinder from './components/IssueFinder';
import ChatComponent from './components/ChatComponent';

const CHAT_SUGGESTIONS = [
  'How do I open my first pull request on GitHub?',
  'Explain how a React useEffect hook works in 3 sentences.',
  "What does 'rebase vs merge' actually mean?",
  'Give me a learning roadmap for contributing to Python libraries.',
];

const POPULAR_REPOS = [
  { name: 'facebook/react', note: 'UI library, JavaScript' },
  { name: 'pallets/flask', note: 'Web framework, Python' },
  { name: 'vercel/next.js', note: 'React framework, TypeScript' },
  { name: 'django/django', note: 'Web framework, Python' },
  { name: 'rust-lang/rustlings', note: 'Exercises, Rust' },
];

const HOME_PROMPTS = [
  'How do I open my first pull request?',
  'What is the difference between rebase and merge?',
  'How do I read an unfamiliar codebase?',
  'What makes a good first issue?',
];

/** One card in the top row: a label, an icon, a value and a link to act on it. */
const StatCard: React.FC<{
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  to: string;
  action: string;
}> = ({ label, value, hint, icon, to, action }) => (
  <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between">
      <Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>{label}</Typography>
      <Box sx={{ color: palette.lichen, display: 'flex' }}>{icon}</Box>
    </Stack>
    <Typography sx={{ fontSize: '1.6rem', fontWeight: 600, letterSpacing: '-0.02em', mt: 0.5 }} noWrap>
      {value}
    </Typography>
    <Typography sx={{ fontSize: '0.78rem', color: palette.lichen }} noWrap>
      {hint}
    </Typography>
    <Button component={RouterLink} to={to} size="small" variant="outlined" sx={{ mt: 1.5, alignSelf: 'flex-start' }}>
      {action}
    </Button>
  </Paper>
);

/** Dashboard: session status, the assistant, a first-contribution checklist and shortcuts. */
export function HomePage() {
  const navigate = useNavigate();
  const {
    repoUrl,
    repoStructure,
    issueGroups,
    contributionPlan,
    recentAnalyses,
    chatMessages,
    askQuestion,
    loadRepository,
  } = useAppData();
  const [question, setQuestion] = useState('');

  const issuesFound = issueGroups.reduce((sum, g) => sum + g.issueCount, 0);
  const questionsAsked = chatMessages.filter((m) => m.sender === 'user').length;
  const repoLabel = repoUrl ? repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '') : '';

  const ask = (text: string) => {
    const value = text.trim();
    if (!value) return;
    askQuestion(value);
    navigate('/chat');
  };

  const checklist = [
    { label: 'Find a good first issue', done: issueGroups.length > 0, to: '/issues' },
    { label: 'Open the repository', done: Boolean(repoStructure), to: '/explore' },
    { label: 'Get a contribution plan', done: Boolean(contributionPlan && contributionPlan.length), to: '/issues' },
    { label: 'Check your change', done: recentAnalyses.length > 0, to: '/analyze' },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' } }}>
        <StatCard
          label="Issues found"
          value={String(issuesFound)}
          hint={issuesFound ? `Across ${issueGroups.length} projects` : 'Search by the skills you know'}
          icon={<ManageSearchOutlined sx={{ fontSize: 20 }} />}
          to="/issues"
          action="Find issues"
        />
        <StatCard
          label="Open repository"
          value={repoLabel || 'None yet'}
          hint={repoStructure ? 'Ready to browse' : 'Paste any GitHub link'}
          icon={<AccountTreeOutlined sx={{ fontSize: 20 }} />}
          to="/explore"
          action={repoLabel ? 'Keep exploring' : 'Open a repository'}
        />
        <StatCard
          label="Code checks"
          value={String(recentAnalyses.length)}
          hint="Explanations and security reviews"
          icon={<FactCheckOutlined sx={{ fontSize: 20 }} />}
          to="/analyze"
          action="Check code"
        />
        <StatCard
          label="Questions asked"
          value={String(questionsAsked)}
          hint="To the Code Scout assistant"
          icon={<AutoAwesomeOutlined sx={{ fontSize: 20 }} />}
          to="/chat"
          action="Open chat"
        />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' } }}>
        {/* The assistant, front and centre */}
        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', display: 'grid', placeItems: 'center', bgcolor: palette.pine, color: '#FFFFFF' }}>
              <AutoAwesomeOutlined sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: '1rem' }}>Ask Code Scout</Typography>
              <Typography sx={{ fontSize: '0.82rem', color: palette.lichen }}>
                The AI assistant for code, Git and open source.
              </Typography>
            </Box>
          </Stack>
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              ask(question);
            }}
            sx={{
              mt: 2.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 0.75,
              pl: 1.75,
              border: `1px solid ${palette.contour}`,
              borderRadius: '12px',
              boxShadow: '0 1px 2px rgba(9,9,11,0.05)',
              '&:focus-within': { borderColor: palette.ink, boxShadow: '0 0 0 3px rgba(9,9,11,0.08)' },
            }}
          >
            <InputBase
              fullWidth
              placeholder="Ask anything, for example: how do I fork a repository?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              inputProps={{ 'aria-label': 'Ask Code Scout' }}
              sx={{ fontSize: '0.9rem' }}
            />
            <IconButton
              type="submit"
              aria-label="Send question"
              disabled={!question.trim()}
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: palette.pine,
                color: '#FFFFFF',
                '&:hover': { bgcolor: palette.pineDeep, color: '#FFFFFF' },
                '&.Mui-disabled': { bgcolor: palette.hover, color: palette.lichen },
              }}
            >
              <ArrowUpwardRounded sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
          <Box sx={{ mt: 2, display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
            {HOME_PROMPTS.map((p) => (
              <Box
                key={p}
                component="button"
                type="button"
                onClick={() => ask(p)}
                sx={{
                  textAlign: 'left',
                  font: 'inherit',
                  fontSize: '0.85rem',
                  color: palette.ink,
                  bgcolor: palette.sheet,
                  border: `1px solid ${palette.contour}`,
                  borderRadius: '10px',
                  px: 1.75,
                  py: 1.25,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: palette.hover },
                  '&:focus-visible': { outline: `2px solid ${palette.blaze}`, outlineOffset: 1 },
                }}
              >
                {p}
              </Box>
            ))}
          </Box>
        </Paper>

        {/* First contribution checklist */}
        <Paper sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1rem' }}>Your first contribution</Typography>
          <Typography sx={{ fontSize: '0.82rem', color: palette.lichen }}>
            {doneCount} of {checklist.length} steps done this session
          </Typography>
          <LinearProgress variant="determinate" value={(doneCount / checklist.length) * 100} sx={{ mt: 1.5, height: 6 }} />
          <Stack spacing={0.5} sx={{ mt: 2 }}>
            {checklist.map((item, i) => (
              <Box
                key={item.label}
                component={RouterLink}
                to={item.to}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  px: 1,
                  py: 1,
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: palette.ink,
                  '&:hover': { bgcolor: palette.hover },
                }}
              >
                {item.done ? (
                  <CheckCircleRounded sx={{ fontSize: 20, color: palette.success }} />
                ) : (
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: `1.5px solid ${palette.contourStrong}`,
                      fontSize: '0.7rem',
                      display: 'grid',
                      placeItems: 'center',
                      color: palette.lichen,
                    }}
                  >
                    {i + 1}
                  </Box>
                )}
                <Typography sx={{ fontSize: '0.875rem', flex: 1, color: item.done ? palette.lichen : palette.ink }}>
                  {item.label}
                </Typography>
                <ChevronRightRounded sx={{ fontSize: 18, color: palette.lichen }} />
              </Box>
            ))}
          </Stack>
        </Paper>
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' } }}>
        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1rem' }}>Popular repositories</Typography>
          <Typography sx={{ fontSize: '0.82rem', color: palette.lichen }}>Open one to browse its files and plan a contribution.</Typography>
          <Stack divider={<Box sx={{ borderTop: `1px solid ${palette.contour}` }} />} sx={{ mt: 1.5 }}>
            {POPULAR_REPOS.map((repo) => (
              <Stack key={repo.name} direction="row" alignItems="center" spacing={1.5} sx={{ py: 1.25 }}>
                <GitHub sx={{ fontSize: 20, color: palette.moss }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }} noWrap>
                    {repo.name}
                  </Typography>
                  <Typography sx={{ fontSize: '0.78rem', color: palette.lichen }} noWrap>
                    {repo.note}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    loadRepository(`https://github.com/${repo.name}`);
                    navigate('/explore');
                  }}
                >
                  Open
                </Button>
              </Stack>
            ))}
          </Stack>
        </Paper>

        <Paper sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1rem' }}>Recent code checks</Typography>
          <Typography sx={{ fontSize: '0.82rem', color: palette.lichen }}>Snippets you checked in this session.</Typography>
          {recentAnalyses.length === 0 ? (
            <Box
              sx={{
                mt: 2,
                flex: 1,
                minHeight: 180,
                border: `1px dashed ${palette.contourStrong}`,
                borderRadius: '10px',
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
                p: 3,
              }}
            >
              <Box>
                <FactCheckOutlined sx={{ fontSize: 28, color: palette.lichen }} />
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, mt: 1 }}>No code checked yet</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: palette.lichen, mt: 0.5 }}>
                  Paste a snippet to get an explanation and a bug review.
                </Typography>
                <Button component={RouterLink} to="/analyze" size="small" variant="outlined" sx={{ mt: 2 }}>
                  Check code
                </Button>
              </Box>
            </Box>
          ) : (
            <Stack divider={<Box sx={{ borderTop: `1px solid ${palette.contour}` }} />} sx={{ mt: 1.5 }}>
              {recentAnalyses.map((item) => (
                <Typography key={item.id} sx={{ fontSize: '0.875rem', py: 1.25 }} noWrap>
                  {item.preview || 'Untitled snippet'}
                </Typography>
              ))}
            </Stack>
          )}
        </Paper>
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: { xs: 'calc(100vh - 96px)', sm: 'calc(100vh - 112px)' }, minHeight: 480 }}>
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
      {/* Left: what Code Scout does */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: palette.ink,
          color: '#FFFFFF',
          p: 5,
        }}
      >
        <Logo inverted />
        <Box sx={{ maxWidth: 460 }}>
          <Typography sx={{ fontSize: '2rem', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            Make your first open-source contribution with an AI guide.
          </Typography>
          <Stack spacing={1.75} sx={{ mt: 4 }}>
            {[
              'Find good first issues that match your skills',
              'Browse any public GitHub repository',
              'Get a step-by-step plan written from the real code',
              'Ask the AI assistant anything about code',
            ].map((line) => (
              <Stack key={line} direction="row" spacing={1.5} alignItems="center">
                <CheckCircleRounded sx={{ fontSize: 20, color: 'rgba(255,255,255,0.85)' }} />
                <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem' }}>{line}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
          Free for students and first-time contributors.
        </Typography>
      </Box>

      {/* Right: the form */}
      <Box sx={{ display: 'grid', placeItems: 'center', px: { xs: 2.5, sm: 4 }, py: 6 }}>
        <Box sx={{ width: '100%', maxWidth: 380 }}>
          <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 4 }}>
            <Logo />
          </Box>
          <Typography component="h1" sx={{ fontSize: '1.6rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
            {isLogin ? 'Sign in to Code Scout' : 'Create your account'}
          </Typography>
          <Typography sx={{ color: palette.lichen, mt: 0.75, fontSize: '0.9rem' }}>
            {isLogin ? 'Welcome back. Continue where you left off.' : 'It is free and takes under a minute.'}
          </Typography>

          <Stack spacing={2} sx={{ mt: 3.5 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {isLogin && (
              <>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={onGoogle}
                  disabled={googleSubmitting}
                  startIcon={googleSubmitting ? undefined : <GoogleMark />}
                  sx={{ minHeight: 42 }}
                >
                  {googleSubmitting ? <CircularProgress size={18} /> : 'Continue with Google'}
                </Button>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
                  <Typography sx={{ color: palette.lichen, fontSize: '0.75rem' }}>or continue with email</Typography>
                  <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
                </Stack>
              </>
            )}
            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={1.75}>
                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  size="medium"
                  autoComplete="email"
                />
                <TextField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  fullWidth
                  size="medium"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  helperText={isLogin ? undefined : 'At least 6 characters.'}
                />
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={submitting || !isEmailLikelyValid || !password}
                  sx={{ minHeight: 42 }}
                >
                  {submitting ? <CircularProgress size={18} sx={{ color: '#FFFFFF' }} /> : isLogin ? 'Sign in' : 'Create account'}
                </Button>
              </Stack>
            </Box>
            <Typography sx={{ color: palette.lichen, fontSize: '0.85rem', textAlign: 'center' }}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <Box
                component={RouterLink}
                to={isLogin ? '/signup' : '/login'}
                sx={{ color: palette.ink, fontWeight: 500, textUnderlineOffset: 3 }}
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </Box>
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

/** Google's "G" mark for the sign-in button. */
function GoogleMark() {
  return (
    <Box component="svg" viewBox="0 0 48 48" sx={{ width: 18, height: 18 }} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </Box>
  );
}

export function LoginPage() {
  return <AuthPage mode="login" />;
}

export function SignupPage() {
  return <AuthPage mode="signup" />;
}
