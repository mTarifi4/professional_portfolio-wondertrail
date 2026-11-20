import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { PROFILE_STORAGE_KEY } from '../profile/ProfileProvider';
import { WelcomeScreen } from './WelcomeScreen';

const routes = <Route path="/" element={<WelcomeScreen />} />;
const nameField = () => screen.getByLabelText('Your name');
const start = () => userEvent.click(screen.getByRole('button', { name: /Find my books/ }));

describe('WelcomeScreen', () => {
  it('invites the child to start an adventure', () => {
    renderAt('/', routes);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your next adventure starts with your name.' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('WonderTrail');
  });

  it('shows a friendly error for a missing name', async () => {
    renderAt('/', routes);
    await start();
    expect(screen.getByText('Please type your name')).toBeInTheDocument();
    expect(nameField()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('rejects a name with digits', async () => {
    renderAt('/', routes);
    await userEvent.type(nameField(), 'Ava2');
    await start();
    expect(screen.getByText('Please use letters only')).toBeInTheDocument();
  });

  it('counts letters as the name is typed', async () => {
    renderAt('/', routes);
    await userEvent.type(nameField(), 'Zoë');
    expect(screen.getByText('3/12')).toBeInTheDocument();
  });

  it('saves a tidied profile with the chosen age and hero, then goes to the shelf', async () => {
    renderAt('/', routes);
    await userEvent.type(nameField(), '  ava ');
    await userEvent.selectOptions(screen.getByLabelText('How old are you?'), '7');
    await userEvent.click(screen.getByRole('radio', { name: 'Cookie Scout' }));
    await start();

    expect(screen.getByTestId('location')).toHaveTextContent('/shelf');
    expect(JSON.parse(sessionStorage.getItem(PROFILE_STORAGE_KEY) ?? 'null')).toEqual({
      name: 'Ava',
      age: 7,
      avatarId: 'red-panda',
    });
  });

  it('starts with the first hero picked and age 8', () => {
    renderAt('/', routes);
    expect(screen.getByRole('radio', { name: 'Cookie Scout' })).toBeChecked();
    expect(screen.getByLabelText('How old are you?')).toHaveValue('8');
  });

  it('prefills an existing profile', () => {
    renderAt('/', routes, { profile: { name: 'Mary-Jane', age: 10, avatarId: 'red-panda' } });
    expect(nameField()).toHaveValue('Mary-Jane');
    expect(screen.getByLabelText('How old are you?')).toHaveValue('10');
  });

  it('limits the name field to 12 characters', () => {
    renderAt('/', routes);
    expect(nameField()).toHaveAttribute('maxLength', '12');
  });
});
