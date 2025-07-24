import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const router = useRouter();
  
  // Navigation items
  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Investments', path: '/investments' },
  ];
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Investment Tracker
          </Typography>
          <Box>
            {navItems.map((item) => (
              <Link href={item.path} key={item.path} passHref legacyBehavior>
                <Button 
                  color="inherit" 
                  sx={{ 
                    mx: 1,
                    fontWeight: router.pathname === item.path ? 'bold' : 'normal',
                    borderBottom: router.pathname === item.path ? '2px solid white' : 'none'
                  }}
                >
                  {item.name}
                </Button>
              </Link>
            ))}
          </Box>
        </Toolbar>
      </AppBar>
      
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>
      
      <Box component="footer" sx={{ py: 3, bgcolor: 'background.paper', mt: 'auto' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" align="center">
            © {new Date().getFullYear()} Investment Tracker
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
