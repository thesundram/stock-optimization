'use client';

import { useState, useEffect } from 'react';
import { Bell, Settings, Search, ChevronDown, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  criticalAlerts: number;
  onSelectArea?: (area: string) => void;
}

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    const root = document.documentElement;
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initial = stored || (root.classList.contains('dark') ? 'dark' : 'light');
    setTheme(initial);
    // Apply initial theme class
    root.classList.toggle('dark', initial === 'dark');
  }, []);
  
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };
  
  return { theme, toggleTheme };
}

export function Header({ criticalAlerts, onSelectArea }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  
  const handleAreaClick = (areaCode: string) => {
    // Select the area in the dashboard state
    onSelectArea?.(areaCode);
    // Scroll to the area card after a short delay to allow state update
    setTimeout(() => {
      const element = document.getElementById(`area-card-${areaCode.toLowerCase()}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };
  
  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-card px-4 shadow-sm lg:px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <span className="text-sm font-bold text-primary-foreground">SF</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">SteelFlow</span>
        </div>
        
        <nav className="hidden items-center gap-1 md:flex">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-foreground"
            onClick={() => scrollToSection('overview-section')}
          >
            Overview
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                Plant Areas <ChevronDown className="ml-1 h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => handleAreaClick('BF')}>
                Blast Furnace (BF)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAreaClick('SMS')}>
                Steel Melting Shop (SMS)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAreaClick('LRF')}>
                Ladle Refining (LRF)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAreaClick('CCM')}>
                Continuous Casting (CCM)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAreaClick('HRM')}>
                Hot Rolling Mill (HRM)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAreaClick('CRM')}>
                Cold Rolling Mill (CRM)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground"
            onClick={() => scrollToSection('analytics-section')}
          >
            Analytics
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground"
            onClick={() => scrollToSection('insights-section')}
          >
            Reports
          </Button>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Search className="h-4 w-4" />
          <span className="sr-only">Search</span>
        </Button>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative h-8 w-8"
          onClick={() => scrollToSection('alerts-section')}
        >
          <Bell className="h-4 w-4" />
          {criticalAlerts > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -right-1 -top-1 h-4 w-4 rounded-full p-0 text-[10px]"
            >
              {criticalAlerts}
            </Badge>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
        
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="sr-only">Toggle theme</span>
        </Button>
        
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
          <span className="sr-only">Settings</span>
        </Button>
        
        <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <span className="text-xs font-medium">OP</span>
        </div>
      </div>
    </header>
  );
}
