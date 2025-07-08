import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { complaintsAPI, usersAPI } from '../utils/api';
import {
  UsersIcon,
  MessageSquareIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  BarChart3Icon,
  PieChartIcon,
  SettingsIcon,
  LogOutIcon,
  BellIcon,
  SearchIcon,
  FilterIcon,
  MoreVerticalIcon,
  EyeIcon,
  EditIcon,
  TrashIcon,
  UserPlusIcon,
  FileTextIcon,
  MapPinIcon,
  CalendarIcon,
  StarIcon
} from 'lucide-react';
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  Box,
  Card,
  CardContent,
  Grid,
  IconButton,
  useTheme,
  Avatar,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { DataGrid } from '@mui/x-data-grid';
import { Visibility, Edit, Delete } from '@mui/icons-material';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { success, error } = useNotification();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0,
    activeUsers: 0,
    newUsersToday: 0,
    complaintsToday: 0,
    averageResolutionTime: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch admin statistics
      const [usersResponse, complaintsResponse] = await Promise.all([
        usersAPI.getAll({ limit: 10 }),
        complaintsAPI.getAll({ limit: 10 })
      ]);
      
      if (usersResponse.data.success) {
        setRecentUsers(usersResponse.data.data.users || []);
        setStats(prev => ({
          ...prev,
          totalUsers: usersResponse.data.data.total || 0,
          activeUsers: usersResponse.data.data.users?.filter(u => u.status === 'active').length || 0
        }));
      }
      
      if (complaintsResponse.data.success) {
        const complaints = complaintsResponse.data.data.complaints || [];
        setRecentComplaints(complaints);
        setStats(prev => ({
          ...prev,
          totalComplaints: complaintsResponse.data.data.total || 0,
          resolvedComplaints: complaints.filter(c => c.status === 'resolved').length,
          pendingComplaints: complaints.filter(c => c.status === 'pending').length
        }));
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      success('Logged out successfully!');
      router.push('/auth/login');
    } catch (err) {
      error('Error logging out');
    }
  };

  // Modern glassmorphic stat card
  const StatCard = ({ icon: Icon, title, value, color = 'blue', trend }) => (
    <Card
      component={motion.div}
      whileHover={{ scale: 1.03 }}
      className="backdrop-blur-lg bg-white/60 border border-white/30 shadow-2xl rounded-2xl"
      sx={{
        minWidth: 180,
        borderRadius: 4,
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)',
        background: 'rgba(255,255,255,0.6)',
        border: '1px solid rgba(255,255,255,0.3)',
        mb: 2,
      }}
    >
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box
            className={`p-3 rounded-xl bg-${color}-100`}
            sx={{ background: theme.palette[color]?.[100] || '#e3f2fd' }}
          >
            <Icon className={`w-6 h-6`} style={{ color: theme.palette[color]?.[600] || '#1976d2' }} />
          </Box>
          {trend && (
            <Box color={trend > 0 ? 'success.main' : 'error.main'} display="flex" alignItems="center" fontSize={14}>
              <TrendingUpIcon className="w-4 h-4 mr-1" />
              {Math.abs(trend)}%
            </Box>
          )}
        </Box>
        <Typography variant="h5" fontWeight={700} color="text.primary" mb={0.5}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{title}</Typography>
      </CardContent>
    </Card>
  );

  // Users DataGrid columns
  const userColumns = [
    {
      field: 'avatar',
      headerName: '',
      width: 60,
      renderCell: (params) => (
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
          {params.row.name?.charAt(0)?.toUpperCase()}
        </Avatar>
      ),
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
    },
    { field: 'name', headerName: 'Name', width: 160 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'role', headerName: 'Role', width: 120, renderCell: (params) => (
      <span style={{
        background: params.value === 'admin' ? '#ede9fe' : params.value === 'super_admin' ? '#fee2e2' : '#dbeafe',
        color: params.value === 'admin' ? '#7c3aed' : params.value === 'super_admin' ? '#dc2626' : '#2563eb',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 500,
        textTransform: 'capitalize',
      }}>{params.value}</span>
    ) },
    { field: 'userType', headerName: 'Type', width: 110, renderCell: (params) => (
      <span style={{
        background: params.value === 'both' ? '#d1fae5' : params.value === 'solver' ? '#fef9c3' : '#f3f4f6',
        color: params.value === 'both' ? '#047857' : params.value === 'solver' ? '#b45309' : '#374151',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 500,
        textTransform: 'capitalize',
      }}>{params.value}</span>
    ) },
    { field: 'status', headerName: 'Status', width: 110, renderCell: (params) => (
      <span style={{
        background: params.value === 'active' ? '#d1fae5' : '#fee2e2',
        color: params.value === 'active' ? '#047857' : '#dc2626',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 500,
        textTransform: 'capitalize',
      }}>{params.value}</span>
    ) },
    { field: 'createdAt', headerName: 'Joined', width: 110, valueGetter: (params) => new Date(params.value).toLocaleDateString() },
    {
      field: 'actions',
      headerName: '',
      width: 110,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="View"><IconButton color="primary"><Visibility /></IconButton></Tooltip>
          <Tooltip title="Edit"><IconButton color="success"><Edit /></IconButton></Tooltip>
          <Tooltip title="Delete"><IconButton color="error"><Delete /></IconButton></Tooltip>
        </Box>
      ),
    },
  ];

  // Complaints DataGrid columns
  const complaintColumns = [
    { field: 'title', headerName: 'Title', width: 200 },
    { field: 'description', headerName: 'Description', width: 220 },
    { field: 'user', headerName: 'User', width: 140, valueGetter: (params) => params.row.user?.name || 'Unknown' },
    { field: 'email', headerName: 'Email', width: 180, valueGetter: (params) => params.row.user?.email || '' },
    { field: 'status', headerName: 'Status', width: 110, renderCell: (params) => (
      <span style={{
        background: params.value === 'resolved' ? '#d1fae5' : params.value === 'in_progress' ? '#fef9c3' : '#fee2e2',
        color: params.value === 'resolved' ? '#047857' : params.value === 'in_progress' ? '#b45309' : '#dc2626',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 500,
        textTransform: 'capitalize',
      }}>{params.value}</span>
    ) },
    { field: 'priority', headerName: 'Priority', width: 110, renderCell: (params) => (
      <span style={{
        background: params.value === 'high' ? '#fee2e2' : params.value === 'medium' ? '#fef9c3' : '#d1fae5',
        color: params.value === 'high' ? '#dc2626' : params.value === 'medium' ? '#b45309' : '#047857',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 500,
        textTransform: 'capitalize',
      }}>{params.value || 'low'}</span>
    ) },
    { field: 'createdAt', headerName: 'Created', width: 110, valueGetter: (params) => new Date(params.value).toLocaleDateString() },
    {
      field: 'actions',
      headerName: '',
      width: 110,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="View"><IconButton color="primary"><Visibility /></IconButton></Tooltip>
          <Tooltip title="Edit"><IconButton color="success"><Edit /></IconButton></Tooltip>
          <Tooltip title="Delete"><IconButton color="error"><Delete /></IconButton></Tooltip>
        </Box>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <Box className="min-h-screen w-full bg-gradient-to-br from-blue-100/60 via-white/80 to-cyan-100/60 flex flex-col">
      {/* AppBar */}
      <AppBar position="sticky" elevation={0} sx={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(12px)', boxShadow: 'none', borderBottom: '1px solid #e0e0e0' }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="menu" onClick={() => setDrawerOpen(true)} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" color="text.primary" fontWeight={700} sx={{ flexGrow: 1 }}>
            Admin Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.name}
          </Typography>
        </Toolbar>
      </AppBar>
      {/* Drawer/Sidebar */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: 220,
            background: 'rgba(255,255,255,0.8)',
            backdropFilter: 'blur(16px)',
            borderRight: '1px solid #e0e0e0',
          },
        }}
      >
        <Box p={3}>
          <Typography variant="h6" fontWeight={700} mb={2}>Menu</Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            <button className={`text-left font-medium ${activeTab === 'overview' ? 'text-blue-600' : 'text-gray-700'}`} onClick={() => setActiveTab('overview')}>Overview</button>
            <button className={`text-left font-medium ${activeTab === 'users' ? 'text-blue-600' : 'text-gray-700'}`} onClick={() => setActiveTab('users')}>Users</button>
            <button className={`text-left font-medium ${activeTab === 'complaints' ? 'text-blue-600' : 'text-gray-700'}`} onClick={() => setActiveTab('complaints')}>Complaints</button>
          </Box>
        </Box>
      </Drawer>
      {/* Main Content */}
      <Box flex={1} p={3} className="w-full max-w-7xl mx-auto">
        {activeTab === 'overview' && (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={UsersIcon} title="Total Users" value={stats.totalUsers} color="blue" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={CheckCircleIcon} title="Resolved Complaints" value={stats.resolvedComplaints} color="green" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={XCircleIcon} title="Pending Complaints" value={stats.pendingComplaints} color="red" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={ClockIcon} title="Avg. Resolution Time" value={stats.averageResolutionTime + ' hrs'} color="purple" />
            </Grid>
          </Grid>
        )}
        {activeTab === 'users' && (
          <Card className="backdrop-blur-lg bg-white/60 border border-white/30 shadow-2xl rounded-2xl p-4 mb-6">
            <Typography variant="h6" fontWeight={700} mb={2}>Users</Typography>
            <div style={{ height: 480, width: '100%' }}>
              <DataGrid
                rows={recentUsers.map(u => ({ ...u, id: u._id }))}
                columns={userColumns}
                pageSize={7}
                rowsPerPageOptions={[7, 14, 21]}
                disableSelectionOnClick
                autoHeight={false}
              />
            </div>
          </Card>
        )}
        {activeTab === 'complaints' && (
          <Card className="backdrop-blur-lg bg-white/60 border border-white/30 shadow-2xl rounded-2xl p-4 mb-6">
            <Typography variant="h6" fontWeight={700} mb={2}>Complaints</Typography>
            <div style={{ height: 480, width: '100%' }}>
              <DataGrid
                rows={recentComplaints.map(c => ({ ...c, id: c._id }))}
                columns={complaintColumns}
                pageSize={7}
                rowsPerPageOptions={[7, 14, 21]}
                disableSelectionOnClick
                autoHeight={false}
              />
            </div>
          </Card>
        )}
        {/* ...rest of the dashboard... */}
      </Box>
    </Box>
  );
}
