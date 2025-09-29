import Routes from './Routes'
import { Toaster } from './components/ui/toaster'
import { ThemeProvider } from './contexts/ThemeContext'

function App() {
  console.log('App component rendering...');
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Routes />
        <Toaster />
      </div>
    </ThemeProvider>
  )
}

export default App