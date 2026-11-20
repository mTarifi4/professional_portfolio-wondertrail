import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { avatars } from '../../content/avatars';
import { MAX_AGE, MIN_AGE, NAME_MAX_LENGTH, validateAge, validateName } from '../../domain/profile';
import { Icon } from '../components/Icon';
import { SiteHeader } from '../components/SiteHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile } from '../profile/useProfile';
import styles from './WelcomeScreen.module.css';

const AGES = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);
const DEFAULT_AGE = 8;

interface FormErrors {
  name?: string;
  age?: string;
}

export function WelcomeScreen() {
  const { profile, setProfile } = useProfile();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name ?? '');
  const [age, setAge] = useState(String(profile?.age ?? DEFAULT_AGE));
  const [avatarId, setAvatarId] = useState(profile?.avatarId ?? avatars[0].id);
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
    setProfile({ name: nameResult.value, age: ageResult.value, avatarId });
    navigate('/shelf');
  }

  return (
    <div className={styles.screen}>
      <SiteHeader>A little story, starring you</SiteHeader>
      <main className={styles.grid}>
        <section className={styles.copy}>
          <p className={styles.eyebrow}>
            <Icon name="sparkle" size={15} /> A story made for you
          </p>
          <h1 className={styles.title}>Your next adventure starts with your name.</h1>
          <p className={styles.lead}>
            Pick a book, explore the panels, and play a story quiz. There’s a little wonder waiting
            for you.
          </p>
          <div className={styles.doodle} aria-hidden="true">
            <span className={styles.doodleStar}>
              <Icon name="star" size={22} />
            </span>
            <span className={styles.miniBook}>
              THE
              <br />
              NEXT
              <br />
              CHAPTER
            </span>
            <span className={styles.doodleCaption}>
              Turn the page.
              <br />
              Find yourself.
            </span>
          </div>
        </section>

        <form className={styles.card} onSubmit={onSubmit} noValidate>
          <p className={styles.step}>Before we begin</p>
          <h2 className={styles.cardTitle}>Who’s our hero?</h2>
          <p className={styles.intro}>Just a name and age. Your adventure is ready.</p>

          <fieldset className={styles.avatars}>
            <legend className={styles.label}>Choose your story hero</legend>
            {avatars.map((avatar) => (
              <label key={avatar.id} className={styles.avatar}>
                <input
                  type="radio"
                  name="avatar"
                  className={styles.avatarInput}
                  value={avatar.id}
                  checked={avatarId === avatar.id}
                  onChange={() => setAvatarId(avatar.id)}
                />
                <img
                  className={styles.avatarImage}
                  src={avatar.image.src}
                  alt=""
                  width={avatar.image.width}
                  height={avatar.image.height}
                />
                <span>{avatar.name}</span>
                <span className={styles.avatarCheck}>
                  <Icon name="check-circle" size={18} />
                </span>
              </label>
            ))}
          </fieldset>

          <label className={styles.label} htmlFor="child-name">
            Your name
          </label>
          <input
            id="child-name"
            className={styles.input}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Zoë"
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-invalid={errors.name !== undefined}
            aria-describedby="child-name-hint"
          />
          <p id="child-name-hint" className={errors.name ? styles.error : styles.hint}>
            {errors.name ?? (
              <>
                <span>1–12 letters, spaces, hyphens, or apostrophes</span>
                <span>
                  {[...name].length}/{NAME_MAX_LENGTH}
                </span>
              </>
            )}
          </p>

          <label className={styles.label} htmlFor="child-age">
            How old are you?
          </label>
          <span className={styles.selectWrap}>
            <select
              id="child-age"
              className={styles.input}
              value={age}
              onChange={(event) => setAge(event.target.value)}
              aria-invalid={errors.age !== undefined}
              aria-describedby={errors.age ? 'child-age-error' : undefined}
            >
              {AGES.map((option) => (
                <option key={option} value={option}>
                  {option} years old
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={18} />
          </span>
          {errors.age && (
            <p id="child-age-error" className={styles.error}>
              {errors.age}
            </p>
          )}

          <button type="submit" className={styles.start}>
            Find my books <Icon name="arrow-right" size={19} />
          </button>
          <p className={styles.privacy}>No account needed. Your name stays in this tab.</p>
        </form>
      </main>
      <footer className={styles.footer}>
        <span>Made for curious minds, ages 6–12</span>
        <span>Four pages. One big adventure.</span>
      </footer>
    </div>
  );
}
