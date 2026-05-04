import React, { useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { FloatingElement } from '../components/AntiGravityLayout';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role') || 'Donor';
  const [isLogin, setIsLogin] = useState(true);
  
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: requestedRole, bloodGroup: 'O+', location: '', age: ''
  });

  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let user;
      if (isLogin) {
        user = await login(formData.email, formData.password);
      } else {
        user = await register(formData);
      }

      if (user.role === 'Donor') navigate('/donor');
      else if (user.role === 'Hospital') navigate('/hospital');
      else if (user.role === 'Admin') navigate('/admin');
    } catch (err) {
      alert('Authentication failed');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <FloatingElement floatRange={20}>
        <div className="glass-panel" style={{ width: '400px' }}>
          <h2 className="neon-text-blue" style={{ textAlign: 'center' }}>
            {isLogin ? `${formData.role} Login` : `${formData.role} Registration`}
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', marginTop: '2rem' }}>
            {!isLogin && <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />}
            <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
            <input type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            
            {!isLogin && formData.role === 'Donor' && (
              <>
                <select value={formData.bloodGroup} onChange={e => setFormData({...formData, bloodGroup: e.target.value})}>
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="O+">O+</option><option value="O-">O-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                </select>
                <input type="text" placeholder="Location/City" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                <input type="number" placeholder="Age" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} required />
              </>
            )}

            <button type="submit" className="neon-button" style={{ marginTop: '1rem' }}>
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1rem', cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </p>
        </div>
      </FloatingElement>
    </div>
  );
};

export default Auth;
