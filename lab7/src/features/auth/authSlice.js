import { createSlice } from '@reduxjs/toolkit';

const TOKEN_KEY = 'idea_token';
const USER_ID_KEY = 'idea_user_id';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem(TOKEN_KEY) || null,
    userId: localStorage.getItem(USER_ID_KEY)
      ? Number(localStorage.getItem(USER_ID_KEY))
      : null,
  },
  reducers: {
    setCredentials(state, action) {
      const { token, userId } = action.payload;
      state.token = token;
      state.userId = userId;
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (userId != null) localStorage.setItem(USER_ID_KEY, String(userId));
    },
    logout(state) {
      state.token = null;
      state.userId = null;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_ID_KEY);
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;