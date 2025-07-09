import Link from 'next/link';
import { useRouter } from 'next/router';
import { AppBar, Toolbar, IconButton, Typography, Box, Button, Drawer, List, ListItem, ListItemText } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/complaints/new', label: 'Post' },
  { href: '/feed', label: 'Feed' },
  { href: '/admin-dashboard', label: 'Dashboard' },
];

export default function Header() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <AppBar position="sticky" elevation={0} sx={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', boxShadow: 'none', borderBottom: '1px solid #e0e0e0' }}>
      <Toolbar className="max-w-7xl mx-auto w-full px-2 md:px-6">
        <Link href="/" legacyBehavior>
          <a className="flex items-center gap-2 mr-6">
            <span className="text-2xl font-extrabold text-blue-700 tracking-tight">Complaint</span>
            <span className="text-lg font-bold text-cyan-600">Platform</span>
          </a>
        </Link>
        <Box sx={{ flexGrow: 1 }} />
        <Box className="hidden md:flex gap-2">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} legacyBehavior>
              <a className={`px-4 py-2 rounded-lg font-semibold transition hover:bg-blue-100/60 hover:text-blue-700 ${router.pathname === link.href ? 'bg-blue-600 text-white' : 'text-gray-700'}`}>{link.label}</a>
            </Link>
          ))}
        </Box>
        <Box className="md:hidden">
          <IconButton edge="end" color="inherit" onClick={() => setDrawerOpen(true)}>
            <MenuIcon />
          </IconButton>
        </Box>
        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Box sx={{ width: 220 }} role="presentation" onClick={() => setDrawerOpen(false)}>
            <List>
              {navLinks.map(link => (
                <ListItem button key={link.href} component={Link} href={link.href} selected={router.pathname === link.href}>
                  <ListItemText primary={link.label} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
} 