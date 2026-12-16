import { useEffect, useState } from 'react';
import { BookOpen, House, LockKeyhole, LogOut, Network, NotebookPen, Waypoints } from 'lucide-react';
import { AiHub } from './components/AiHub';
import { DeepDsa } from './components/DeepDsa';
import { DsaHome } from './components/DsaHome';
import { LearnDsa } from './components/LearnDsa';
import { LoginDialog, NoteEditor, NotesContext, type ComposeTarget } from './notes/Notes';
import { LegacyNotesImport } from './notes/LegacyNotesImport';
import { useNotes } from './notes/useNotes';
import type { Visibility } from '../shared/notes';
import type { NavTab } from './types';

const pages = [
  { id: 'home', label: 'DSA Home', icon: House },
  { id: 'learn', label: 'Learn DSA', icon: BookOpen },
  { id: 'deep', label: 'Deep DSA', icon: Network },
  { id: 'ai', label: 'AI Engineering', icon: NotebookPen },
] as const;

function readRoute(): { page: NavTab; part?: string } {
  const [page, part] = window.location.hash.slice(1).split('/');
  return { page: pages.find((item) => item.id === page)?.id ?? 'home', part };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pending, setPending] = useState<ComposeTarget | null>(null);
  const [editor, setEditor] = useState<ComposeTarget | null>(null);
  const [notice, setNotice] = useState('');
  const book = useNotes();

  useEffect(() => {
    function changeRoute() {
      setRoute(readRoute());
    }
    window.addEventListener('hashchange', changeRoute);
    return () => window.removeEventListener('hashchange', changeRoute);
  }, []);

  useEffect(() => {
    const label = pages.find(({ id }) => route.page === id)?.label;
    document.title = route.page === 'home' ? 'My Learning Progress · DSA & AI' : `${label} · My Learning Progress`;
    const frame = window.requestAnimationFrame(() => {
      const id = route.page === 'home' && route.part === 'search' ? 'search'
        : route.page === 'deep' && route.part && window.matchMedia('(max-width: 760px)').matches ? 'selected-topic' : null;
      if (id) document.getElementById(id)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!book.owner) setEditor(null);
  }, [book.owner]);

  function compose(target: ComposeTarget) {
    if (book.owner) {
      setEditor(target);
    } else {
      setPending(target);
      setLoginOpen(true);
    }
  }

  function dismissLogin() {
    setLoginOpen(false);
    setPending(null);
  }

  function loggedIn() {
    setEditor(pending);
    setNotice('Logged in. Public and private notes are visible.');
    dismissLogin();
  }

  function saved(visibility: Visibility) {
    setEditor(null);
    setNotice(visibility === 'private' ? 'Private note saved.' : 'Public note saved.');
  }

  return (
    <NotesContext.Provider value={{ ...book, compose }}>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to content</a>
      <header className="site-header">
        <div className="site-nav page-width">
          <a className="site-brand" href="#home" aria-label="My Learning Progress home">
            <span className="brand-icon"><Waypoints size={21} aria-hidden="true" /></span>
            <span>My Learning<span className="brand-tail"> Progress</span></span>
          </a>
          <nav aria-label="Main navigation">
            {pages.map(({ id, label, icon: Icon }) => (
              <a className={`nav-link ${route.page === id ? 'nav-current' : ''}`} href={`#${id}`} key={id} aria-label={label} aria-current={route.page === id ? 'page' : undefined}>
                <Icon size={16} aria-hidden="true" /><span className={id === 'ai' ? 'nav-ai-full' : undefined}>{label}</span>
                {id === 'ai' && <span className="nav-ai-short" aria-hidden="true">AI</span>}
              </a>
            ))}
          </nav>
          <div className="header-session">
            {book.owner ? (
              <button className="button button-outline header-login" type="button" onClick={() => {
                setEditor(null);
                void book.logout();
                setNotice('Logged out.');
              }}><LogOut size={16} /> Log out</button>
            ) : (
              <button className="button button-outline header-login" type="button" onClick={() => setLoginOpen(true)}><LockKeyhole size={16} /> Login</button>
            )}
          </div>
        </div>
      </header>
      <main className={`page-width page-content page-${route.page}`} id="main-content" tabIndex={-1}>
        {book.owner && <LegacyNotesImport />}
        {route.page === 'home' && <DsaHome />}
        {route.page === 'learn' && <LearnDsa />}
        {route.page === 'deep' && <DeepDsa topicId={route.part} />}
        {route.page === 'ai' && <AiHub view={route.part} />}
      </main>
      <footer className="page-width site-footer"><span>My Learning Progress</span><span>Data Structures, Algorithms & AI</span></footer>
      {loginOpen && <LoginDialog target={pending} close={dismissLogin} success={loggedIn} />}
      {editor && book.owner && <NoteEditor target={editor} close={() => setEditor(null)} saved={(visibility) => {
        if (editor.scope === 'ai' && route.page === 'ai' && route.part !== 'notes') window.location.hash = 'ai/notes';
        saved(visibility);
      }} />}
      <div className={notice ? 'toast shown' : 'toast'} role="status">{notice}</div>
    </NotesContext.Provider>
  );
}
