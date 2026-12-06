'use client';
import { useState, useEffect, useRef } from 'react';
import { HiMiniSquares2X2, HiMiniQrCode, HiMiniUserGroup } from 'react-icons/hi2';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import QRCodes from './QRCodes';
import TeamsView from '../teams/TeamsView';
import SurveyPill from '../survey/SurveyPill';
import { useMyTeam } from '@/hooks/queries/useTeams';

const TABS = [
  { id: 'grid', label: 'Pārskats', Icon: HiMiniSquares2X2 },
  { id: 'qr', label: 'Ieejas kartes', Icon: HiMiniQrCode },
  { id: 'team', label: 'Komanda', Icon: HiMiniUserGroup },
];

const Nav = () => {
  // Prevent hydration errors by ensuring the component is mounted on the client
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const [selectedSection, setSelectedSection] = useState('grid');
  const reduce = useReducedMotion();
  const { data: teamData } = useMyTeam();
  const showNewBadge = teamData && !teamData.introSeen;
  const teamScroll = useRef(null);

  // Disable page scrolling while an overlay (QR or Komanda) is open
  useEffect(() => {
    document.body.style.overflow = selectedSection === 'grid' ? 'auto' : 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [selectedSection]);

  const select = (id) => {
    if (id === 'team' && selectedSection === 'team') {
      teamScroll.current?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    setSelectedSection(id);
  };

  if (!hasMounted) return null;

  return (
    <>
      {/* QR view — always mounted, slides in/out via Framer Motion */}
      <motion.div
        className="fixed inset-0 z-40"
        initial={false}
        animate={{ y: selectedSection === 'qr' ? 0 : '100%' }}
        transition={
          selectedSection === 'qr'
            ? { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            : { duration: 0.28, ease: [0.55, 0, 1, 0.5] }
        }
        style={{ willChange: 'transform' }}
      >
        <QRCodes isOpen={selectedSection === 'qr'} />
      </motion.div>

      {/* Komanda view — mounted while open, fades over the overview */}
      <AnimatePresence>
        {selectedSection === 'team' && (
          <motion.div
            key="teams"
            ref={teamScroll}
            className="fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-background"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="mx-auto w-full max-w-2xl">
              <TeamsView onExit={() => setSelectedSection('grid')} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SurveyPill visible={selectedSection === 'grid'} />

      <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-2xl -translate-x-1/2 border-t-[0.5px] border-[#212121] bg-background px-6 pb-8 pt-3">
        <ul className="flex justify-around">
          {TABS.map(({ id, label, Icon }) => {
            const active = selectedSection === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => select(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center gap-2 transition-colors duration-300 ${active ? 'text-accent' : 'text-foreground'}`}
                >
                  <Icon className="text-3xl" aria-hidden />
                  <span className="text-xs">{label}</span>
                  {id === 'team' && showNewBadge && (
                    <span className="absolute -right-4 -top-1.5 rounded-full bg-accent px-1.5 text-[10px] font-bold uppercase leading-4 text-background">
                      Jauns
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};

export default Nav;
