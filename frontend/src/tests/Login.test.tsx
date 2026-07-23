import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import Login from '../pages/Login';
import { AuthProvider } from '../context/AuthContext';
import * as authApi from '../api/auth';

vi.mock('../api/auth');

const mockedAuthApi = vi.mocked(authApi);

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Login page', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders email and password fields', () => {
    renderLogin();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('submits credentials and stores the session on success', async () => {
    mockedAuthApi.login.mockResolvedValueOnce({
      accessToken: 'access-123',
      refreshToken: 'refresh-123',
      tokenType: 'Bearer',
      user: { id: 'u1', email: 'jane@example.com', fullName: 'Jane Doe', phone: '9876543210', role: 'USER' },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Passw0rd1' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(mockedAuthApi.login).toHaveBeenCalledWith({ email: 'jane@example.com', password: 'Passw0rd1' });
    });
    await waitFor(() => {
      expect(localStorage.getItem('accessToken')).toBe('access-123');
    });
  });

  it('shows an error message when login fails', async () => {
    mockedAuthApi.login.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { message: 'Invalid email or password' } },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText(/something went wrong|invalid email or password/i)).toBeInTheDocument();
    });
  });
});
