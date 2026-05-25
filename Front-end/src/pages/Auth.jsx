import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLogin) {
                const response = await api.post('/api/auth/login', {
                    username: formData.username,
                    password: formData.password
                });
                localStorage.setItem('token', response.data.token);
                // Here we decode the token or simply redirect
                navigate('/');
                window.location.reload(); // Refresh to update nav
            } else {
                await api.post('/api/auth/register', {
                    username: formData.username,
                    email: formData.email,
                    password: formData.password
                });
                setIsLogin(true); // switch to login after successful register
                setFormData({ username: '', email: '', password: '' });
                alert('Inscription réussie ! Veuillez vous connecter.');
            }
        } catch (err) {
            setError(err.response?.data || 'Erreur lors de la requête');
        }
    };

    return (
        <div className="card" style={{ maxWidth: '400px', margin: '40px auto' }}>
            <h2 className="section-title">{isLogin ? 'Connexion' : 'Inscription'}</h2>
            {error && <div style={{ color: 'red', marginBottom: '16px' }}>{error}</div>}
            
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '16px' }}>
                    <label>Nom d'utilisateur</label>
                    <input 
                        type="text" 
                        name="username"
                        className="search-input" 
                        style={{ width: '100%', marginTop: '8px' }}
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />
                </div>
                
                {!isLogin && (
                    <div style={{ marginBottom: '16px' }}>
                        <label>Email</label>
                        <input 
                            type="email" 
                            name="email"
                            className="search-input" 
                            style={{ width: '100%', marginTop: '8px' }}
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                )}
                
                <div style={{ marginBottom: '16px' }}>
                    <label>Mot de passe</label>
                    <input 
                        type="password" 
                        name="password"
                        className="search-input" 
                        style={{ width: '100%', marginTop: '8px' }}
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    {isLogin ? 'Se connecter' : "S'inscrire"}
                </button>
            </form>
            
            <p style={{ marginTop: '16px', textAlign: 'center', cursor: 'pointer', color: 'var(--primary)' }} 
               onClick={() => setIsLogin(!isLogin)}>
                {isLogin ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
            </p>
        </div>
    );
}
