import React, { useState, useEffect } from 'react';

export default function AdminDashboard({ admin, token, apiBaseUrl, onLogout }) {
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' or 'users'
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Course Form States
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseDifficulty, setCourseDifficulty] = useState('Beginner');
  const [modules, setModules] = useState([
    { title: 'Module 1: Introduction', durationSeconds: 600, complexity: 'Standard', content: 'Adaptive readings material for initial study.' }
  ]);

  // User Form States
  const [showUserForm, setShowUserForm] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');

  const [notification, setNotification] = useState('');
  const [error, setError] = useState('');

  // Fetch initial data
  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch Courses
      const coursesRes = await fetch(`${apiBaseUrl}/api/courses`);
      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData);
      }

      // Fetch Users
      const usersRes = await fetch(`${apiBaseUrl}/api/auth/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      console.warn('API error fetching admin data. Injecting simulation fallbacks...', err);
      // Fallback mocks
      setCourses([
        { _id: 'c1', title: 'Calculus and AI Analytics', description: 'Advanced mathematical modeling for deep machine learning integrations.', difficulty: 'Advanced', sections: [{ title: 'Module 1: Limits', durationSeconds: 600 }] }
      ]);
      setUsers([
        { id: 'u1', username: 'ram', email: 'ram@gmail.com', role: 'user', studyHours: 4.2, avgFocus: 86, streak: 3 },
        { id: 'u2', username: 'admin', email: 'admin@gmail.com', role: 'admin', studyHours: 0.0, avgFocus: 100, streak: 0 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [apiBaseUrl, token]);

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setError('');
    setNotification('');

    if (!courseTitle || !courseDesc) {
      setError('Course Title and Description are required.');
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: courseTitle,
          description: courseDesc,
          difficulty: courseDifficulty,
          sections: modules
        })
      });

      if (response.ok) {
        const newC = await response.json();
        setCourses([...courses, newC]);
        setNotification('✔ Course added successfully!');
        setShowCourseForm(false);
        // Reset inputs
        setCourseTitle('');
        setCourseDesc('');
        setCourseDifficulty('Beginner');
        setModules([{ title: 'Module 1: Introduction', durationSeconds: 600, complexity: 'Standard', content: 'Adaptive readings material for initial study.' }]);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to add course.');
      }
    } catch (err) {
      // Mock local addition
      const mockCourse = {
        _id: `mock_course_${Date.now()}`,
        title: courseTitle,
        description: courseDesc,
        difficulty: courseDifficulty,
        sections: modules
      };
      setCourses([...courses, mockCourse]);
      setNotification('✔ Course added (offline demo simulation).');
      setShowCourseForm(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to remove this course?')) return;
    setError('');
    setNotification('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        setCourses(courses.filter(c => c._id !== courseId));
        setNotification('✔ Course removed successfully.');
      } else {
        const errData = await response.json();
        setError(errData.message || 'Failed to remove course.');
      }
    } catch (err) {
      setCourses(courses.filter(c => c._id !== courseId));
      setNotification('✔ Course removed (offline demo simulation).');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setError('');
    setNotification('');

    if (!newUsername || !newUserEmail || !newUserPassword) {
      setError('Username, Email, and Password are required.');
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username: newUsername,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole
        })
      });

      const data = await response.json();
      if (response.ok) {
        // Reload user table details
        setUsers([...users, {
          id: data.id,
          username: data.username,
          email: data.email,
          role: data.role,
          studyHours: 0,
          avgFocus: 85,
          streak: 1
        }]);
        setNotification('✔ User registered successfully!');
        setShowUserForm(false);
        setNewUsername('');
        setNewUserEmail('');
        setNewUserPassword('');
        setNewUserRole('user');
      } else {
        setError(data.message || 'Failed to register user.');
      }
    } catch (err) {
      // Mock local addition
      const mockUser = {
        id: `mock_user_${Date.now()}`,
        username: newUsername,
        email: newUserEmail,
        role: newUserRole,
        studyHours: 0,
        avgFocus: 85,
        streak: 1
      };
      setUsers([...users, mockUser]);
      setNotification('✔ User registered (offline demo simulation).');
      setShowUserForm(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setError('');
    setNotification('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setUsers(users.filter(u => u.id !== userId && u._id !== userId));
        setNotification('✔ User deleted successfully.');
      } else {
        const errData = await response.json();
        setError(errData.message || 'Failed to delete user.');
      }
    } catch (err) {
      setUsers(users.filter(u => u.id !== userId && u._id !== userId));
      setNotification('✔ User deleted (offline demo simulation).');
    }
  };

  const handleAddModuleField = () => {
    const nextIdx = modules.length + 1;
    setModules([...modules, {
      title: `Module ${nextIdx}: New Segment`,
      durationSeconds: 600,
      complexity: 'Standard',
      content: 'Adaptive readings material for study.'
    }]);
  };

  const handleUpdateModule = (idx, field, value) => {
    const updated = [...modules];
    updated[idx][field] = value;
    setModules(updated);
  };

  return (
    <div style={styles.dashboard}>
      {/* Admin Sidebar */}
      <aside style={styles.sidebar} className="glass-card">
        <div style={styles.profileBox}>
          <div style={styles.avatar}>
            <span style={styles.avatarIcon}>🛡️</span>
          </div>
          <div style={styles.profileDetails}>
            <h4 style={styles.profileName}>{admin?.username || 'Administrator'}</h4>
            <span style={styles.profileRole}>Admin Account</span>
          </div>
        </div>

        <nav style={styles.navMenu}>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'courses' ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'courses' ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'courses' ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('courses'); setError(''); setNotification(''); }}
          >
            📚 Manage Courses
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'users' ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'users' ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'users' ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('users'); setError(''); setNotification(''); }}
          >
            👥 Users & Rankings
          </button>
        </nav>

        <div style={styles.sidebarFooter}>
          <button style={styles.logoutBtn} onClick={onLogout}>
            🚪 Sign Out Admin
          </button>
        </div>
      </aside>

      {/* Main Console Work Area */}
      <main className="main-content">
        <div style={styles.header}>
          <h1 style={styles.title}>Admin Control Center</h1>
          <p style={styles.subtitle}>Manage course curriculum databases and monitor registered users statistics.</p>
        </div>

        {notification && (
          <div style={styles.successAlert}>
            <span>{notification}</span>
          </div>
        )}

        {error && (
          <div style={styles.errorAlert}>
            <span>⚠️ {error}</span>
          </div>
        )}

        {loading ? (
          <div style={styles.loaderContainer}><span className="spinner"></span></div>
        ) : activeTab === 'courses' ? (
          <div style={styles.contentWrapper}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Course Curriculum List</h2>
              <button className="btn btn-primary" onClick={() => setShowCourseForm(!showCourseForm)}>
                {showCourseForm ? 'Hide Form' : '➕ Add New Course'}
              </button>
            </div>

            {showCourseForm && (
              <form onSubmit={handleAddCourse} style={styles.formCard} className="glass-card">
                <h3 style={styles.formTitle}>Add Course Curriculum</h3>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Course Title</label>
                  <input 
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    style={styles.input}
                    placeholder="e.g. Applied Physics & Thermodynamics"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea 
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                    style={styles.textarea}
                    placeholder="Provide description summary..."
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Course Difficulty</label>
                  <select 
                    value={courseDifficulty} 
                    onChange={(e) => setCourseDifficulty(e.target.value)}
                    style={styles.select}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div style={styles.moduleSubform}>
                  <div style={styles.sectionHeader}>
                    <h4 style={styles.subTitle}>📚 Course Modules ({modules.length})</h4>
                    <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={handleAddModuleField}>
                      ➕ Add Module
                    </button>
                  </div>

                  {modules.map((mod, idx) => (
                    <div key={idx} style={styles.moduleCard}>
                      <input 
                        type="text"
                        value={mod.title}
                        onChange={(e) => handleUpdateModule(idx, 'title', e.target.value)}
                        style={styles.input}
                        placeholder="Module Title"
                        required
                      />
                      <textarea 
                        value={mod.content}
                        onChange={(e) => handleUpdateModule(idx, 'content', e.target.value)}
                        style={{ ...styles.textarea, height: '60px', marginTop: '6px' }}
                        placeholder="Module reading contents..."
                        required
                      />
                    </div>
                  ))}
                </div>

                <button type="submit" className="btn btn-accent" style={{ marginTop: '1rem' }}>
                  Save Course to Database
                </button>
              </form>
            )}

            <div style={styles.catalogGrid}>
              {courses.map((course) => (
                <div key={course._id || course.id} className="glass-card" style={styles.courseCard}>
                  <div style={styles.courseHeader}>
                    <span style={styles.difficultyBadge}>{course.difficulty}</span>
                    <span style={styles.segmentCount}>{course.sections?.length || 0} Modules</span>
                  </div>
                  <h3 style={styles.cardCourseTitle}>{course.title}</h3>
                  <p style={styles.cardCourseDesc}>{course.description}</p>
                  <button 
                    className="btn btn-secondary" 
                    style={{ ...styles.deleteBtn, marginTop: 'auto' }}
                    onClick={() => handleDeleteCourse(course._id || course.id)}
                  >
                    🗑️ Remove Course
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={styles.contentWrapper}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>User Registry & Stats</h2>
              <button className="btn btn-primary" onClick={() => setShowUserForm(!showUserForm)}>
                {showUserForm ? 'Hide Form' : '➕ Add User Account'}
              </button>
            </div>

            {showUserForm && (
              <form onSubmit={handleAddUser} style={styles.formCard} className="glass-card">
                <h3 style={styles.formTitle}>Register New User Account</h3>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Username</label>
                  <input 
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    style={styles.input}
                    placeholder="e.g. student99"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input 
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    style={styles.input}
                    placeholder="student@example.com"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Initial Password</label>
                  <input 
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    style={styles.input}
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Account Role</label>
                  <select 
                    value={newUserRole} 
                    onChange={(e) => setNewUserRole(e.target.value)}
                    style={styles.select}
                  >
                    <option value="user">Student User (Normal)</option>
                    <option value="admin">Administrator (Access Console)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-accent" style={{ marginTop: '1rem' }}>
                  Register Account
                </button>
              </form>
            )}

            <div className="glass-card" style={styles.tableCard}>
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.theadRow}>
                      <th style={styles.th}>Username</th>
                      <th style={styles.th}>Email Address</th>
                      <th style={styles.th}>Role</th>
                      <th style={styles.th}>Streak</th>
                      <th style={styles.th}>Focus</th>
                      <th style={styles.th}>Study Hours</th>
                      <th style={styles.th}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, idx) => (
                      <tr key={idx} style={styles.tbodyRow}>
                        <td style={{ ...styles.td, fontWeight: '700', color: '#fff' }}>{u.username}</td>
                        <td style={styles.td}>{u.email}</td>
                        <td style={styles.td}>
                          <span style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            backgroundColor: u.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(168, 85, 247, 0.15)',
                            color: u.role === 'admin' ? 'var(--danger-color)' : 'var(--primary-color)'
                          }}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td style={styles.td}>🔥 {u.streak || 0} days</td>
                        <td style={styles.td}>{u.avgFocus || 85}%</td>
                        <td style={styles.td}>{u.studyHours || 0} hrs</td>
                        <td style={styles.td}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', color: 'var(--danger-color)', border: '1px solid rgba(239,68,68,0.2)' }}
                            onClick={() => handleDeleteUser(u.id || u._id)}
                            disabled={u.username === admin.username} // Can't delete self
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  dashboard: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    minHeight: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-primary)',
  },
  sidebar: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.25rem 1.5rem',
    borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
    backgroundColor: 'var(--bg-secondary)',
    borderRight: '1px solid rgba(255, 255, 255, 0.05)',
    borderTop: 'none',
    borderBottom: 'none',
    borderLeft: 'none',
    overflowY: 'auto',
  },
  profileBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '2rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1.25rem',
  },
  avatar: {
    width: '45px',
    height: '45px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: '1.3rem',
  },
  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  profileName: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  profileRole: {
    fontSize: '0.75rem',
    color: 'var(--danger-color)',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1.5rem',
  },
  navItem: {
    padding: '0.7rem 1.25rem',
    background: 'none',
    border: '1px solid transparent',
    borderRadius: '30px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'var(--transition-fast)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  sidebarFooter: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1.25rem',
    marginTop: 'auto',
  },
  logoutBtn: {
    width: '100%',
    padding: '0.75rem 1rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(239, 68, 68, 0.15)',
    borderRadius: '30px',
    color: 'var(--danger-color)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'var(--transition-fast)',
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #fff, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.25rem',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff',
  },
  subTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
  },
  contentWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formCard: {
    padding: '2rem',
    marginBottom: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  formTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '0.75rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  input: {
    padding: '0.8rem 1rem',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
  },
  textarea: {
    padding: '0.8rem 1rem',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    minHeight: '80px',
    resize: 'vertical',
  },
  select: {
    padding: '0.8rem 1rem',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
  },
  moduleSubform: {
    padding: '1.25rem',
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid rgba(255,255,255,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  moduleCard: {
    padding: '1rem',
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  catalogGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  courseCard: {
    padding: '1.5rem',
    minHeight: '220px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  courseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
  },
  difficultyBadge: {
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontWeight: '700',
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    color: 'var(--primary-color)',
  },
  segmentCount: {
    color: 'var(--text-muted)',
  },
  cardCourseTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
  },
  cardCourseDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  deleteBtn: {
    width: '100%',
    fontSize: '0.85rem',
    padding: '0.5rem',
    color: 'var(--danger-color)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
  },
  tableCard: {
    padding: '1.5rem',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  theadRow: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  th: {
    padding: '0.75rem 1rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  tbodyRow: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
  },
  td: {
    padding: '0.9rem 1rem',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  loaderContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '200px',
  },
  successAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--success-color)',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  },
  errorAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--danger-color)',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  }
};
