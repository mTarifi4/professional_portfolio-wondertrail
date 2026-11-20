import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { avatars } from '../../content/avatars';
import { MAX_AGE, MIN_AGE, NAME_MAX_LENGTH, validateAge, validateName } from '../../domain/profile';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile } from '../profile/useProfile';
import styles from './WelcomeScreen.module.css';

const AGES = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);

interface FormErrors {
  name?: string;
  age?: string;
}

export function WelcomeScreen() {
  const { profile, setProfile } = useProfile();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name ?? '');
  const [age, setAge] = useState<number | null>(profile?.age ?? null);
  const [errors, setErrors] = useState<FormErrors>({});
  useDocumentTitle();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nameResult = validateName(name);
    const ageResult = validateAge(age);
    if (!nameResult.ok || !ageResult.ok) {
      setErrors({
        name: nameResult.ok ? undefined : nameResult.error,
        age: ageResult.ok ? undefined : ageResult.error,
      });
      return;
    }
    setProfile({ name: nameResult.value, age: ageResult.value, avatarId: avatars[0].id });
    navigate('/shelf');
  }

  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>WonderTrail</h1>
      <p className={styles.tagline}>Stories where you are the hero!</p>

      <form className={styles.card} onSubmit={onSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="child-name">
            What’s your name?
          </label>
          <input
            id="child-name"
            className={styles.nameInput}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-invalid={errors.name !== undefined}
            aria-describedby={errors.name ? 'child-name-error' : undefined}
          />
          {errors.name && (
            <p id="child-name-error" className={styles.error} role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <fieldset
          className={styles.field}
          aria-invalid={errors.age !== undefined}
          aria-describedby={errors.age ? 'child-age-error' : undefined}
        >
          <legend className={styles.legend}>How old are you?</legend>
          <div className={styles.ages}>
            {AGES.map((option) => (
              <label key={option} className={styles.age}>
                <input
                  type="radio"
                  name="age"
                  className={styles.ageInput}
                  value={option}
                  checked={age === option}
                  onChange={() => setAge(option)}
                />
                <span className={styles.ageLabel}>{option}</span>
              </label>
            ))}
          </div>
          {errors.age && (
            <p id="child-age-error" className={styles.error} role="alert">
              {errors.age}
            </p>
          )}
        </fieldset>

        <button type="submit" className={styles.start}>
          Start
        </button>
      </form>
    </main>
  );
}
