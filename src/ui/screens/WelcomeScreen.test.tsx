import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { PROFILE_STORAGE_KEY } from '../profile/ProfileProvider';
import { WelcomeScreen } from './WelcomeScreen';

const routes = <Route path="/" element={<WelcomeScreen />} />;

describe('WelcomeScreen', () => {
  it('shows friendly errors for a missing name and age', async () => {
    renderAt('/', routes);
    await userEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByText('Please type your name')).toBeInTheDocument();
    expect(screen.getByText('Please pick your age')).toBeInTheDocument();
    expect(screen.getByLabelText('What’s your name?')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('location')).toHaveTextContent('/');
  });

  it('rejects a name with digits', async () => {
    renderAt('/', routes);
    await userEvent.type(screen.getByLabelText('What’s your name?'), 'Ava2');
    await userEvent.click(screen.getByRole('radio', { name: '7' }));
    await userEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByText('Please use letters only')).toBeInTheDocument();
  });

  it('saves a tidied profile and goes to the shelf', async () => {
    renderAt('/', routes);
    await userEvent.type(screen.getByLabelText('What’s your name?'), '  ava ');
    await userEvent.click(screen.getByRole('radio', { name: '7' }));
    await userEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/shelf');
    expect(JSON.parse(sessionStorage.getItem(PROFILE_STORAGE_KEY) ?? 'null')).toEqual({
      name: 'Ava',
      age: 7,
      avatarId: 'red-panda',
    });
  });

  it('prefills an existing profile', () => {
    renderAt('/', routes, { profile: { name: 'Mary-Jane', age: 10, avatarId: 'red-panda' } });
    expect(screen.getByLabelText('What’s your name?')).toHaveValue('Mary-Jane');
    expect(screen.getByRole('radio', { name: '10' })).toBeChecked();
  });

  it('titles the tab with the app name', () => {
    renderAt('/', routes);
    expect(document.title).toBe('WonderTrail');
  });

  it('limits the name field to 12 characters', () => {
    renderAt('/', routes);
    expect(screen.getByLabelText('What’s your name?')).toHaveAttribute('maxLength', '12');
  });
});
