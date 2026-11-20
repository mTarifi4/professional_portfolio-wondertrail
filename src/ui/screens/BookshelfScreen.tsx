import { useNavigate } from 'react-router';
import { stories } from '../../content';
import { getAvatar } from '../../content/avatars';
import type { Story } from '../../domain/story';
import { BookCover } from '../components/BookCover';
import { Icon } from '../components/Icon';
import { SiteHeader } from '../components/SiteHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile, useRequiredProfile } from '../profile/useProfile';
import styles from './BookshelfScreen.module.css';

function isForAge(story: Story, age: number): boolean {
  return story.ageRange.min <= age && age <= story.ageRange.max;
}

export function BookshelfScreen() {
  const profile = useRequiredProfile();
  const { clear } = useProfile();
  const navigate = useNavigate();
  useDocumentTitle('Your bookshelf');
  const avatar = getAvatar(profile.avatarId);

  function startOver() {
    clear();
    navigate('/');
  }

  return (
    <div className={styles.screen}>
      <SiteHeader>
        <button
          type="button"
          className={styles.profileChip}
          onClick={startOver}
          aria-label="Not you? Start over"
          title="Not you? Start over"
        >
          <img className={styles.profileAvatar} src={avatar.image.src} alt="" />
          <span>
            {profile.name}, age {profile.age}
          </span>
        </button>
      </SiteHeader>
      <main>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Your little library</p>
          <h1 className={styles.title}>Pick your adventure, {profile.name}.</h1>
          <p className={styles.lead}>
            Both stories are yours to explore. One is just right for your age.
          </p>
        </div>
        <ul className={styles.shelf}>
          {stories.map((story) => (
            <li key={story.id}>
              <BookCover
                story={story}
                highlighted={isForAge(story, profile.age)}
                onOpen={() => navigate(`/read/${story.id}`)}
              />
            </li>
          ))}
        </ul>
        <p className={styles.footer}>
          <Icon name="sparkle" size={16} /> Every story has a little room for you.
        </p>
      </main>
    </div>
  );
}
