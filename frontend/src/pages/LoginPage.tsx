import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@velozity.com');
  const [password, setPassword] = useState('Password@123');

  const handleLogin = async () => {
    await login(email, password);
    navigate('/dashboard');
  };

  return (
    <div style={{ maxWidth: 420, margin: '80px auto' }}>
      <h2>Login</h2>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={{ width: '100%', marginBottom: 8 }} />
      <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" style={{ width: '100%', marginBottom: 8 }} />
      <button onClick={handleLogin}>Sign in</button>
    </div>
  );
}
