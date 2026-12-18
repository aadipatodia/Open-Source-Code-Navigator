// Issue finder — skills-based search for good-first-issue tickets, grouped by repo.
import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  Chip,
  Alert,
  Stack,
  InputAdornment,
  IconButton,
  Collapse,
} from '@mui/material';
import { Search as SearchIcon, LaunchRounded, ExpandMoreRounded } from '@mui/icons-material';
import { brand, fonts, palette } from '../theme';
import { Issue, RepoIssueGroup } from '../types';

interface IssueFinderProps {
  onFindIssues: (skills: string) => void | Promise<void>;
  onSelectIssue: (issue: Issue) => void;
  loading: boolean;
  groups: RepoIssueGroup[];
  error: string;
}

const PRESETS = ['Python', 'React', 'TypeScript', 'docs', 'Rust', 'Go', 'design'];

/** Return "1 issue" or "3 issues" — simple English pluralization. */
const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** Search form + collapsible results list, one section per repository. */
const IssueFinder: React.FC<IssueFinderProps> = ({
  onFindIssues,
  onSelectIssue,
  loading,
  groups,
  error,
}) => {
  const [skills, setSkills] = useState('');
  const [openRepo, setOpenRepo] = useState<string | null>(null);

  // A new set of results should start collapsed rather than keep a stale repo open.
  useEffect(() => {
    setOpenRepo(groups.length === 1 ? groups[0].repoName : null);
  }, [groups]);

  const totalIssues = groups.reduce((sum, group) => sum + group.issueCount, 0);

  const handleSearch = () => {
    if (skills.trim()) onFindIssues(skills);
  };

  const addPreset = (preset: string) => {
    setSkills((prev) => {
      const tokens = prev
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.includes(preset)) return prev;
      return [...tokens, preset].join(', ');
    });
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField
            fullWidth
            placeholder="e.g. Python, React, docs"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: brand.textSubtle, fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={loading || !skills.trim()}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{ minWidth: 140, height: 56 }}
          >
            {loading ? 'Searching…' : 'Search'}
          </Button>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
          <Typography variant="body2" sx={{ color: brand.textSubtle, alignSelf: 'center', mr: 0.5 }}>
            Add a skill
          </Typography>
          {PRESETS.map((preset) => (
            <Chip
              key={preset}
              label={preset}
              size="small"
              onClick={() => addPreset(preset)}
              variant="outlined"
              sx={{ cursor: 'pointer' }}
              disabled={loading}
            />
          ))}
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {groups.length > 0 && (
        <Paper sx={{ p: 0, overflow: 'hidden' }}>
          <Box
            sx={{
              px: 3,
              py: 1.75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              borderBottom: `1px solid ${brand.border}`,
            }}
          >
            <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.2rem' }}>
              {plural(totalIssues, 'issue')} in {plural(groups.length, 'project')}
            </Typography>
            <Typography variant="body2" sx={{ color: brand.textMuted }}>
              Open a project, then choose an issue to get its plan.
            </Typography>
          </Box>

          <Box sx={{ maxHeight: '64vh', overflowY: 'auto' }}>
            {groups.map((group, groupIdx) => {
              const isOpen = openRepo === group.repoName;
              const [owner, name] = group.repoName.split('/');

              return (
                <Box
                  key={group.repoName}
                  sx={{
                    borderBottom:
                      groupIdx < groups.length - 1 ? `1px solid ${brand.border}` : 'none',
                  }}
                >
                  <Box
                    onClick={() => setOpenRepo(isOpen ? null : group.repoName)}
                    sx={{
                      px: 3,
                      py: 2,
                      display: 'flex',
                      gap: 2,
                      alignItems: 'center',
                      cursor: 'pointer',
                      background: isOpen ? brand.surfaceMuted : 'transparent',
                      '&:hover': { background: brand.surfaceMuted },
                    }}
                  >

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          color: brand.text,
                          fontWeight: 500,
                          lineHeight: 1.35,
                          fontFamily: fonts.mono,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Box component="span" sx={{ color: brand.textSubtle }}>
                          {owner}/
                        </Box>
                        {name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: brand.textMuted }}>
                        {plural(group.issueCount, 'good first issue')}
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      component="a"
                      href={group.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open ${group.repoName} on GitHub`}
                    >
                      <LaunchRounded fontSize="small" />
                    </IconButton>
                    <ExpandMoreRounded
                      sx={{
                        color: brand.textSubtle,
                        transition: 'transform 180ms ease',
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                      }}
                    />
                  </Box>

                  <Collapse in={isOpen} unmountOnExit>
                    <Box sx={{ background: brand.surfaceElevated, borderTop: `1px solid ${brand.border}` }}>
                      {group.issues.map((issue) => (
                        <Box
                          key={issue.id}
                          onClick={() => onSelectIssue(issue)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && onSelectIssue(issue)}
                          sx={{
                            pl: 3,
                            pr: 3,
                            py: 1.75,
                            ml: 3,
                            display: 'flex',
                            gap: 2,
                            alignItems: 'center',
                            cursor: 'pointer',
                            borderLeft: `3px solid ${palette.contour}`,
                            '&:hover, &:focus-visible': { borderLeftColor: palette.blaze, background: brand.surface },
                            '&:focus-visible': { outline: 'none' },
                          }}
                        >
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              sx={{ color: brand.text, fontWeight: 700, lineHeight: 1.4 }}
                            >
                              {issue.title}
                            </Typography>
                            {issue.labels.length > 0 && (
                              <Stack
                                direction="row"
                                spacing={0.75}
                                sx={{ mt: 1 }}
                                flexWrap="wrap"
                                useFlexGap
                              >
                                {issue.labels.slice(0, 6).map((label) => (
                                  <Chip
                                    key={label}
                                    label={label}
                                    size="small"
                                    variant="outlined"
                                    sx={{ height: 22, fontSize: '0.74rem', fontWeight: 400, color: brand.textMuted }}
                                  />
                                ))}
                              </Stack>
                            )}
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{ color: palette.pine, fontWeight: 700, whiteSpace: 'nowrap', display: { xs: 'none', sm: 'block' } }}
                          >
                            Get a plan
                          </Typography>
                          <IconButton
                            size="small"
                            component="a"
                            href={issue.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="Open issue on GitHub"
                          >
                            <LaunchRounded fontSize="small" />
                          </IconButton>
                        </Box>
                      ))}

                      {group.issueCount > group.issues.length && (
                        <Typography
                          variant="caption"
                          sx={{ display: 'block', pl: 7.5, py: 1.5, color: brand.textSubtle }}
                        >
                          Showing {group.issues.length} of {group.issueCount}. See the rest on
                          GitHub.
                        </Typography>
                      )}
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Box>
        </Paper>
      )}
    </Stack>
  );
};

export default IssueFinder;
