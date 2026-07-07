import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Grid,
  Autocomplete,
  Tooltip
} from '@mui/material';
import { Add, Refresh, Edit, Delete, Visibility } from '@mui/icons-material';
import { useAuth, api } from '../context/AuthContext';

const TraineeManagement = () => {
  const { user } = useAuth();
  const canManage = ['super_admin', 'program_supervisor', 'batch_manager'].includes(user?.role);
  const navigate = useNavigate();
  const [cohorts, setCohorts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [filterProgram, setFilterProgram] = useState('All');
  const [filterDivision, setFilterDivision] = useState('All');
  const [filterCohort, setFilterCohort] = useState('All');
  const [filterStartDateFrom, setFilterStartDateFrom] = useState('');
  const [filterStartDateTo, setFilterStartDateTo] = useState('');
  const [isFocusedFrom, setIsFocusedFrom] = useState(false);
  const [isFocusedTo, setIsFocusedTo] = useState(false);
  const [filterStage, setFilterStage] = useState('All');

  // Divisions and locations states
  const [divisions, setDivisions] = useState([]);
  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(false);

  // Dialog states - Batch
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchEditOpen, setBatchEditOpen] = useState(false);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({
    division: '',
    program: 'dabi',
    cohort: '',
    location: '',
    start_date: '',
    end_date: '',
    status: 'scheduled'
  });
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchError, setBatchError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cohortsRes, batchesRes, divisionsRes] = await Promise.all([
        api.get('cohorts/'),
        api.get('batches/'),
        api.get('regional-offices/divisions/')
      ]);
      setCohorts(cohortsRes.data);
      setBatches(batchesRes.data);
      setDivisions(divisionsRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load training batch structures.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    setLocationsLoading(true);
    try {
      const res = await api.get('regional-offices/divisions/locations/');
      if (Array.isArray(res.data)) {
        setLocations(res.data);
      }
    } catch (err) {
      console.warn("Failed to fetch locations", err);
    } finally {
      setLocationsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchLocations();
  }, []);

  // --- BATCH HANDLERS ---
  const handleBatchOpen = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setBatchForm({
      division: divisions.length > 0 ? divisions[0].id : '',
      program: 'dabi',
      cohort: cohorts.length > 0 ? cohorts[0].id : '',
      location: '',
      start_date: todayStr,
      end_date: todayStr,
      status: 'inactive'
    });
    setBatchError('');
    setBatchOpen(true);
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    if (!batchForm.division || !batchForm.program || !batchForm.cohort || !batchForm.location || !batchForm.start_date || !batchForm.end_date) {
      setBatchError('Please fill in all required fields.');
      return;
    }
    setBatchSubmitting(true);
    setBatchError('');

    try {
      await api.post('batches/', batchForm);
      setBatchOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setBatchError(
        err.response?.data?.detail || 
        err.response?.data?.location?.[0] || 
        err.response?.data?.division?.[0] || 
        'Failed to create batch.'
      );
    } finally {
      setBatchSubmitting(false);
    }
  };

  const handleBatchEditOpen = (batch) => {
    setSelectedBatch(batch);
    setBatchForm({
      division: batch.division || '',
      program: batch.program || 'dabi',
      cohort: batch.cohort,
      location: batch.location,
      start_date: batch.start_date,
      end_date: batch.end_date || batch.start_date,
      status: batch.status || 'inactive'
    });
    setBatchError('');
    setBatchEditOpen(true);
  };

  const handleBatchEditSubmit = async (e) => {
    e.preventDefault();
    if (!batchForm.division || !batchForm.program || !batchForm.cohort || !batchForm.location || !batchForm.start_date || !batchForm.end_date) {
      setBatchError('Please fill in all fields.');
      return;
    }
    setBatchSubmitting(true);
    setBatchError('');

    try {
      await api.patch(`batches/${selectedBatch.id}/`, batchForm);
      setBatchEditOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setBatchError(
        err.response?.data?.detail || 
        err.response?.data?.location?.[0] || 
        err.response?.data?.division?.[0] || 
        'Failed to edit batch.'
      );
    } finally {
      setBatchSubmitting(false);
    }
  };

  const handleBatchDeleteOpen = (batch) => {
    setSelectedBatch(batch);
    setBatchError('');
    setBatchDeleteOpen(true);
  };

  const handleBatchDeleteSubmit = async () => {
    setBatchSubmitting(true);
    setBatchError('');
    try {
      await api.delete(`batches/${selectedBatch.id}/`);
      setBatchDeleteOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setBatchError(err.response?.data?.detail || 'Failed to delete batch.');
    } finally {
      setBatchSubmitting(false);
    }
  };

  const getBatchActiveStage = (batch) => {
    const stageOrder = { basic: 1, refresher_1: 2, refresher_2: 3, refresher_3: 4, refresher_4: 5 };
    const stages = (batch.stages || []).filter(s => ['scheduled', 'completed'].includes(s.status));
    if (stages.length === 0) {
      return 'basic';
    }
    const latest = stages.reduce((max, s) => {
      const currentVal = stageOrder[s.stage_type] || 0;
      const maxVal = stageOrder[max.stage_type] || 0;
      return currentVal > maxVal ? s : max;
    }, stages[0]);
    return latest.stage_type;
  };

  const renderMiniStepper = (batch) => {
    const stagesList = ['basic', 'refresher_1', 'refresher_2', 'refresher_3', 'refresher_4'];
    const stageNames = {
      basic: 'Basic Training',
      refresher_1: 'Refresher 1',
      refresher_2: 'Refresher 2',
      refresher_3: 'Refresher 3',
      refresher_4: 'Refresher 4'
    };
    
    const stageLabels = {
      basic: 'B',
      refresher_1: 'R1',
      refresher_2: 'R2',
      refresher_3: 'R3',
      refresher_4: 'R4'
    };
    
    const stageColors = {
      basic: '#4f46e5',      // indigo
      refresher_1: '#ec4899', // pink
      refresher_2: '#8b5cf6', // violet
      refresher_3: '#0d9488', // teal
      refresher_4: '#d97706'  // amber
    };

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0, py: 0.5 }}>
        {stagesList.map((stageKey, idx) => {
          const stage = (batch.stages || []).find(s => s.stage_type === stageKey);
          const status = stage?.status || 'inactive';
          const isCompleted = status === 'completed';
          const isActive = status === 'active';
          const isScheduled = status === 'scheduled';
          
          let tooltipTitle = `${stageNames[stageKey]}: Pending`;
          if (isCompleted) {
            tooltipTitle = `${stageNames[stageKey]}: Completed`;
          } else if (isActive) {
            tooltipTitle = `${stageNames[stageKey]}: Active`;
          } else if (isScheduled) {
            tooltipTitle = `${stageNames[stageKey]}: Scheduled (${stage.start_date || 'No Date'})`;
          }

          // Decide styling based on status
          let bg = 'action.disabledBackground';
          let border = '1px solid';
          let borderColor = 'divider';
          let textColor = 'text.disabled';

          if (isCompleted) {
            bg = 'success.main';
            borderColor = 'success.main';
            textColor = '#fff';
          } else if (isActive) {
            bg = stageColors[stageKey];
            borderColor = stageColors[stageKey];
            textColor = '#fff';
          } else if (isScheduled) {
            bg = `${stageColors[stageKey]}10`; // very light background
            borderColor = stageColors[stageKey];
            textColor = stageColors[stageKey];
          }

          // Decide connecting line color
          const nextStageKey = stagesList[idx];
          const nextStage = (batch.stages || []).find(s => s.stage_type === nextStageKey);
          const nextStatus = nextStage?.status || 'inactive';
          let lineColor = 'divider';
          if (nextStatus === 'completed') {
            lineColor = 'success.main';
          } else if (nextStatus === 'active' || nextStatus === 'scheduled') {
            lineColor = stageColors[nextStageKey];
          }

          return (
            <React.Fragment key={stageKey}>
              {idx > 0 && (
                <Box 
                  sx={{ 
                    width: 12, 
                    height: 2, 
                    bgcolor: lineColor,
                    opacity: 0.7
                  }} 
                />
              )}
              <Tooltip title={tooltipTitle} arrow>
                <Box 
                  sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 22, 
                    height: 22, 
                    borderRadius: '6px',
                    bgcolor: bg,
                    border: border,
                    borderColor: borderColor,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isActive ? `0 0 8px ${stageColors[stageKey]}60` : 'none',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      boxShadow: 2
                    }
                  }} 
                >
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, color: textColor, lineHeight: 1 }}>
                    {stageLabels[stageKey]}
                  </Typography>
                </Box>
              </Tooltip>
            </React.Fragment>
          );
        })}
      </Box>
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
            Trainee Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Organize training schedules and track active student batches.
          </Typography>
        </Box>
        <Box>
          <Tooltip title="Refresh Batch List" arrow>
            <IconButton onClick={fetchData} disabled={loading} color="primary" sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {canManage && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleBatchOpen}
                disabled={cohorts.length === 0}
                sx={{
                  background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  borderRadius: 2
                }}
              >
                Create Batch
              </Button>
            </Box>
          )}

          {/* Filters Panel */}
          <Card sx={{ mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="filter-program-label">Program</InputLabel>
                    <Select
                      labelId="filter-program-label"
                      value={filterProgram}
                      label="Program"
                      onChange={(e) => setFilterProgram(e.target.value)}
                    >
                      <MenuItem value="All">All Programs</MenuItem>
                      <MenuItem value="dabi">Dabi</MenuItem>
                      <MenuItem value="progoti">Progoti</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="filter-division-label">Division</InputLabel>
                    <Select
                      labelId="filter-division-label"
                      value={filterDivision}
                      label="Division"
                      onChange={(e) => setFilterDivision(e.target.value)}
                    >
                      <MenuItem value="All">All Divisions</MenuItem>
                      {divisions.map((d) => (
                        <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="filter-cohort-label">Cohort Category</InputLabel>
                    <Select
                      labelId="filter-cohort-label"
                      value={filterCohort}
                      label="Cohort Category"
                      onChange={(e) => setFilterCohort(e.target.value)}
                    >
                      <MenuItem value="All">All Cohorts</MenuItem>
                      {cohorts.map((c) => (
                        <MenuItem key={c.id} value={c.id}>{c.name} ({c.cohort_code})</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="filter-stage-label">Active Stage</InputLabel>
                    <Select
                      labelId="filter-stage-label"
                      value={filterStage}
                      label="Active Stage"
                      onChange={(e) => setFilterStage(e.target.value)}
                    >
                      <MenuItem value="All">All Stages</MenuItem>
                      <MenuItem value="basic">Basic Training</MenuItem>
                      <MenuItem value="refresher_1">Refresher 1</MenuItem>
                      <MenuItem value="refresher_2">Refresher 2</MenuItem>
                      <MenuItem value="refresher_3">Refresher 3</MenuItem>
                      <MenuItem value="refresher_4">Refresher 4</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    type={isFocusedFrom || filterStartDateFrom ? "date" : "text"}
                    label="Start Date From"
                    onFocus={() => setIsFocusedFrom(true)}
                    onBlur={() => setIsFocusedFrom(false)}
                    value={filterStartDateFrom}
                    onChange={(e) => setFilterStartDateFrom(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    type={isFocusedTo || filterStartDateTo ? "date" : "text"}
                    label="Start Date To"
                    onFocus={() => setIsFocusedTo(true)}
                    onBlur={() => setIsFocusedTo(false)}
                    value={filterStartDateTo}
                    onChange={(e) => setFilterStartDateTo(e.target.value)}
                  />
                </Grid>
                
                {/* Clear Filters Button & Info */}
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: -1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Showing {(() => {
                      const filteredCount = batches.filter((b) => {
                        if (filterProgram !== 'All' && b.program !== filterProgram) return false;
                        if (filterDivision !== 'All' && b.division != filterDivision) return false;
                        if (filterCohort !== 'All' && b.cohort != filterCohort) return false;
                        if (filterStage !== 'All' && getBatchActiveStage(b) !== filterStage) return false;
                        if (filterStartDateFrom && b.start_date < filterStartDateFrom) return false;
                        if (filterStartDateTo && b.start_date > filterStartDateTo) return false;
                        return true;
                      }).length;
                      return `${filteredCount} of ${batches.length}`;
                    })()} batches
                  </Typography>
                  {(filterProgram !== 'All' || filterDivision !== 'All' || filterCohort !== 'All' || filterStage !== 'All' || filterStartDateFrom || filterStartDateTo) && (
                    <Button 
                      size="small" 
                      onClick={() => {
                        setFilterProgram('All');
                        setFilterDivision('All');
                        setFilterCohort('All');
                        setFilterStage('All');
                        setFilterStartDateFrom('');
                        setFilterStartDateTo('');
                      }}
                      sx={{ fontWeight: 700, color: 'primary.main', textTransform: 'none' }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <TableContainer component={Card} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <Table>
              <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'light' ? '#f8fafc' : '#1e293b' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Batch Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Venue & Division</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Timeline</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Stage Progression</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Trainees</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(() => {
                  const filtered = batches.filter((b) => {
                    if (filterProgram !== 'All' && b.program !== filterProgram) return false;
                    if (filterDivision !== 'All' && b.division != filterDivision) return false;
                    if (filterCohort !== 'All' && b.cohort != filterCohort) return false;
                    if (filterStage !== 'All' && getBatchActiveStage(b) !== filterStage) return false;
                    if (filterStartDateFrom && b.start_date < filterStartDateFrom) return false;
                    if (filterStartDateTo && b.start_date > filterStartDateTo) return false;
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                          {batches.length === 0 ? (
                            cohorts.length === 0 ? "Create a Cohort first to start creating Batches." : "No batches registered in the system."
                          ) : (
                            "No batches match the selected filters."
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  }

                  return filtered.map((b) => (
                    <TableRow key={b.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                              {b.batch_name}
                            </Typography>
                            <Chip 
                              label={b.program === 'dabi' ? 'Dabi' : 'Progoti'} 
                              size="small"
                              sx={{ 
                                fontWeight: 700, 
                                fontSize: '0.65rem',
                                height: 18,
                                textTransform: 'capitalize',
                                bgcolor: b.program === 'dabi' ? 'primary.main' + '15' : 'secondary.main' + '15',
                                color: b.program === 'dabi' ? 'primary.main' : 'secondary.main',
                                border: '1px solid',
                                borderColor: b.program === 'dabi' ? 'primary.main' + '30' : 'secondary.main' + '30',
                              }} 
                            />
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {b.cohort_details?.name || b.cohort}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {b.location}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {b.division_details?.name || 'No Division'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {b.start_date}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            to {b.end_date || b.start_date}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{renderMiniStepper(b)}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {b.participant_count}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            trainees
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="View Batch Details" arrow>
                          <IconButton size="small" onClick={() => navigate(`/batches/${b.id}`)} color="success" sx={{ mr: 1 }}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {canManage && (
                          <>
                            <Tooltip title="Edit Batch" arrow>
                              <IconButton size="small" onClick={() => handleBatchEditOpen(b)} color="primary" sx={{ mr: 1 }}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Batch" arrow>
                              <IconButton size="small" onClick={() => handleBatchDeleteOpen(b)} color="error">
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ));
                })()}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {/* --- BATCH MODALS --- */}
      {/* Create Batch */}
      <Dialog open={batchOpen} onClose={() => setBatchOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Create Training Batch</DialogTitle>
        <DialogContent>
          {batchError && <Alert severity="error" sx={{ mb: 2 }}>{batchError}</Alert>}
          <Box 
            component="form" 
            noValidate 
            sx={{ 
              mt: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5
            }}
          >
            <FormControl fullWidth required>
              <InputLabel id="batch-division-label">Division</InputLabel>
              <Select
                labelId="batch-division-label"
                value={batchForm.division}
                label="Division"
                onChange={(e) => setBatchForm({ ...batchForm, division: e.target.value })}
              >
                {divisions.map((d) => (
                  <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="batch-program-label">Program</InputLabel>
              <Select
                labelId="batch-program-label"
                value={batchForm.program}
                label="Program"
                onChange={(e) => setBatchForm({ ...batchForm, program: e.target.value })}
              >
                <MenuItem value="dabi">Dabi</MenuItem>
                <MenuItem value="progoti">Progoti</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="batch-cohort-label">Cohort Category</InputLabel>
              <Select
                labelId="batch-cohort-label"
                value={batchForm.cohort}
                label="Cohort Category"
                onChange={(e) => setBatchForm({ ...batchForm, cohort: e.target.value })}
              >
                {cohorts.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name} ({c.cohort_code})</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Autocomplete
              id="create-batch-location"
              options={locations}
              value={batchForm.location || null}
              onChange={(event, newValue) => {
                setBatchForm({ ...batchForm, location: newValue || '' });
              }}
              loading={locationsLoading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label="Training Location"
                  placeholder="Search and select location..."
                />
              )}
            />

            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                Schedule basic training
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="start_date"
                    required
                    fullWidth
                    type="date"
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={batchForm.start_date}
                    onChange={(e) => setBatchForm({ ...batchForm, start_date: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="end_date"
                    required
                    fullWidth
                    type="date"
                    label="End Date"
                    InputLabelProps={{ shrink: true }}
                    value={batchForm.end_date}
                    onChange={(e) => setBatchForm({ ...batchForm, end_date: e.target.value })}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setBatchOpen(false)} variant="outlined" sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={batchSubmitting}
            onClick={handleBatchSubmit}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: '#fff',
              fontWeight: 700,
              px: 3
            }}
          >
            {batchSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Create Batch'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Batch */}
      <Dialog open={batchEditOpen} onClose={() => setBatchEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Edit Batch details</DialogTitle>
        <DialogContent>
          {batchError && <Alert severity="error" sx={{ mb: 2 }}>{batchError}</Alert>}
          <Box 
            component="form" 
            noValidate 
            sx={{ 
              mt: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5
            }}
          >
            <FormControl fullWidth required>
              <InputLabel id="edit-batch-division-label">Division</InputLabel>
              <Select
                labelId="edit-batch-division-label"
                value={batchForm.division}
                label="Division"
                onChange={(e) => setBatchForm({ ...batchForm, division: e.target.value })}
              >
                {divisions.map((d) => (
                  <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="edit-batch-program-label">Program</InputLabel>
              <Select
                labelId="edit-batch-program-label"
                value={batchForm.program}
                label="Program"
                onChange={(e) => setBatchForm({ ...batchForm, program: e.target.value })}
              >
                <MenuItem value="dabi">Dabi</MenuItem>
                <MenuItem value="progoti">Progoti</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="edit-batch-cohort-label">Cohort Category</InputLabel>
              <Select
                labelId="edit-batch-cohort-label"
                value={batchForm.cohort}
                label="Cohort Category"
                onChange={(e) => setBatchForm({ ...batchForm, cohort: e.target.value })}
              >
                {cohorts.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name} ({c.cohort_code})</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Autocomplete
              id="edit-batch-location"
              options={locations}
              value={batchForm.location || null}
              onChange={(event, newValue) => {
                setBatchForm({ ...batchForm, location: newValue || '' });
              }}
              loading={locationsLoading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label="Training Location"
                  placeholder="Search and select location..."
                />
              )}
            />

            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                Schedule basic training
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="start_date"
                    required
                    fullWidth
                    type="date"
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={batchForm.start_date}
                    onChange={(e) => setBatchForm({ ...batchForm, start_date: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="end_date"
                    required
                    fullWidth
                    type="date"
                    label="End Date"
                    InputLabelProps={{ shrink: true }}
                    value={batchForm.end_date}
                    onChange={(e) => setBatchForm({ ...batchForm, end_date: e.target.value })}
                  />
                </Grid>
              </Grid>
            </Box>

            <FormControl fullWidth>
              <InputLabel id="edit-batch-status-label">Status</InputLabel>
              <Select
                labelId="edit-batch-status-label"
                value={batchForm.status || 'inactive'}
                label="Status"
                onChange={(e) => setBatchForm({ ...batchForm, status: e.target.value })}
              >
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setBatchEditOpen(false)} variant="outlined" sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={batchSubmitting}
            onClick={handleBatchEditSubmit}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: '#fff',
              fontWeight: 700,
              px: 3
            }}
          >
            {batchSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Batch */}
      <Dialog open={batchDeleteOpen} onClose={() => setBatchDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Training Batch</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to permanently delete batch <strong>{selectedBatch?.batch_name}</strong>?
          </Typography>
          <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>
            Warning: This action is irreversible. All student participants currently enrolled inside this batch will be permanently removed.
          </Typography>
          {batchError && <Alert severity="error" sx={{ mt: 2 }}>{batchError}</Alert>}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setBatchDeleteOpen(false)} variant="outlined" sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={batchSubmitting}
            onClick={handleBatchDeleteSubmit}
            sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
          >
            {batchSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Delete Batch'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TraineeManagement;
