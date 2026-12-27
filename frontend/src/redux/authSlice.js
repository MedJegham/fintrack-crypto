import { createSlice } from '@reduxjs/toolkit';

// Au démarrage, on relit la session gardée dans le navigateur
// (sinon un simple F5 déconnecterait l'utilisateur)
const savedUser = localStorage.getItem('user');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('token'),
    user: savedUser ? JSON.parse(savedUser) : null
  },
  reducers: {
    // payload = { token, user } renvoyé par l'API
    loginSuccess: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
