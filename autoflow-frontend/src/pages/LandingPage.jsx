import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';

export default function LandingPage() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [prompt, setPrompt] = useState("");

    useEffect(() => {
        const root = document.documentElement;
        const previousBodyBackground = document.body.style.backgroundColor;
        const previousHtmlBackground = root.style.backgroundColor;

        root.classList.add("nube-theme");
        root.style.backgroundColor = "#989490";
        document.body.style.backgroundColor = "#989490";

        return () => {
            root.classList.remove("nube-theme");
            root.style.backgroundColor = previousHtmlBackground;
            document.body.style.backgroundColor = previousBodyBackground;
        };
    }, []);

    function buildWorkspacePath() {
        const trimmedPrompt = prompt.trim();
        if (!trimmedPrompt) {
            return "/home";
        }
        return `/home?prompt=${encodeURIComponent(trimmedPrompt)}`;
    }

    const handleStart = (e) => {
        e.preventDefault();
        const target = buildWorkspacePath();
        navigate(isAuthenticated ? target : `/login${target === "/home" ? "" : `?prompt=${encodeURIComponent(prompt.trim())}`}`);
    };

    return (
        <div id="app" style={{ backgroundColor: '#989490' }}>
            
            <nav className="nav" style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, display: 'flex', justifyContent: 'space-between', padding: '2rem 4rem', color: '#fff' }}>
                <div className="nav_logo" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>AutoFlow</div>
                <div className="nav_menu" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    {isAuthenticated ? (
                        <a href="#dashboard" onClick={(e) => { e.preventDefault(); navigate('/home'); }} style={{ color: '#fff', textDecoration: 'none' }}>Dashboard</a>
                    ) : (
                        <>
                            <a href="#register" onClick={(e) => { e.preventDefault(); navigate('/register'); }} style={{ color: '#fff', textDecoration: 'none' }}>Register</a>
                            <a href="#login" onClick={(e) => { e.preventDefault(); navigate('/login'); }} style={{ color: '#fff', textDecoration: 'none', padding: '0.6rem 1.6rem', border: '1px solid rgba(255,255,255,0.5)', borderRadius: '2rem' }}>Login</a>
                        </>
                    )}
                </div>
            </nav>

            <section className="home_intro">
                <div className="home_intro_bg">
                    <div className="el">
                        <div className="el_im">
                            <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80" alt="Hero background" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7)' }} />
                        </div>
                    </div>
                </div>
                <div className="home_intro_info" style={{ position: 'absolute', zIndex: 10, bottom: '20%', left: '5%', color: '#fff' }}>
                    <h1 className="h1" style={{ fontSize: '8vw', lineHeight: '0.9', margin: 0 }}>Automate reminders,<br/>alerts, and reports.</h1>
                </div>
            </section>

            <section className="home_txt product">
                <div className="grid-vw" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 2rem' }}>
                    <h1 className="h1" style={{ fontSize: '4vw', color: '#fff', textAlign: 'center', marginBottom: '4rem' }}>
                        Describe one recurring task.<br/>AutoFlow schedules the rest.
                    </h1>
                    
                    <form onSubmit={handleStart} style={{ display: 'flex', width: '100%', maxWidth: '800px', background: '#fff', borderRadius: '50px', padding: '1rem', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
                        <input 
                            type="text" 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Send a Telegram reminder to overdue customers every Monday..." 
                            style={{ flex: 1, border: 'none', outline: 'none', padding: '0 2rem', fontSize: '1.5rem', background: 'transparent' }} 
                        />
                        <button type="submit" style={{ padding: '1.5rem 3rem', background: '#989490', color: '#fff', border: 'none', borderRadius: '40px', fontSize: '1.2rem', cursor: 'pointer', textTransform: 'uppercase' }}>
                            Start Workflow
                        </button>
                    </form>
                </div>
            </section>

            <section className="home_slider" style={{ padding: '10rem 0' }}>
                <div className="home_slider_h">
                    <div className="home_slider_w" style={{ display: 'flex', gap: '2rem', padding: '0 5rem', overflowX: 'auto' }}>
                        {[
                            { title: 'Telegram reminders', desc: 'Send overdue payment reminders from customer CSV files on a recurring schedule.' },
                            { title: 'Low stock alerts', desc: 'Monitor inventory sheets and email the team before stock runs out.' },
                            { title: 'Weekly PDF reports', desc: 'Generate and send scheduled summaries for owners and operations managers.' }
                        ].map((feature, i) => (
                            <div className="Acard" key={i} style={{ minWidth: '400px', background: '#fff', padding: '3rem', borderRadius: '2rem' }}>
                                <h3 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{feature.title}</h3>
                                <p style={{ fontSize: '1.2rem', color: '#555' }}>{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="foot" style={{ background: '#f2f2f0', padding: '10rem 5rem 5rem' }}>
                <div className="foot_h">
                    <div className="foot_tp" style={{ textAlign: 'center', marginBottom: '5rem' }}>
                        <div className="logo">
                            <h1 style={{ fontSize: '15vw', margin: 0, color: '#989490' }}>AutoFlow</h1>
                        </div>
                    </div>
                    <div className="foot_bp" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
                        <div className="foot_bp_col">
                            <h4>Newsletter</h4>
                            <p>Subscribe for updates</p>
                        </div>
                        <div className="foot_bp_col">
                            <h4>Contact</h4>
                            <p>hello@autoflow.co</p>
                        </div>
                        <div className="foot_bp_col">
                            <h4>Nav</h4>
                            <p>Home</p>
                            <p>About</p>
                        </div>
                        <div className="foot_bp_col">
                            <h4>Social</h4>
                            <p>Twitter</p>
                            <p>LinkedIn</p>
                        </div>
                    </div>
                </div>
            </footer>

        </div>
    );
}
