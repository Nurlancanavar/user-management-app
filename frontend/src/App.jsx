import { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = 'http://localhost:3000/users';

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [editingId, setEditingId] = useState(null);


  const loadUsers = async () => {
    try {
      const res = await axios.get(API_URL);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert('Cannot connect to backend. Is the backend running?');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return alert('Please enter name and email');

    try {
      const payload = { name, email, age: age || null };
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
        setEditingId(null);
      } else {
        await axios.post(API_URL, payload);
      }
      setName('');
      setEmail('');
      setAge('');
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.error || 'An error occurred');
    }
  };

  const startEdit = (user) => {
    setName(user.name);
    setEmail(user.email);
    setAge(user.age || '');
    setEditingId(user.id);
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      loadUsers();
    } catch (err) {
      alert('An error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-extrabold text-white text-center mb-12">
          User Management System
        </h1>


        <div className="bg-white rounded-3xl shadow-2xl p-10 mb-12">
          <h2 className="text-3xl font-semibold mb-6 text-gray-800">
            {editingId ? 'Update User' : 'Add New User'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="number"
              placeholder="Age (optional)"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg"
            />
            <div className="md:col-span-3 flex flex-col md:flex-row gap-4 mt-2">
              <button
                type="submit"
                className="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-semibold"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setName(''); setEmail(''); setAge(''); }}
                  className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <div key={user.id} className="bg-white rounded-2xl shadow-xl p-6 hover:shadow-2xl transition transform hover:-translate-y-1">
              <h3 className="text-xl font-bold text-gray-800">{user.name}</h3>
              <p className="text-gray-600 mt-2">{user.email}</p>
              {user.age && <p className="text-gray-500 mt-1">{user.age} years old</p>}
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => startEdit(user)}
                  className="flex-1 bg-amber-500 text-white py-2 rounded-lg hover:bg-amber-600 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteUser(user.id)}
                  className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {users.length === 0 && (
          <p className="text-center text-white text-xl mt-10">No users found</p>
        )}
      </div>
    </div>
  );
}

export default App;
