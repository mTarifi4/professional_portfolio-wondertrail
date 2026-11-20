import { APP_NAME } from '../hooks/useDocumentTitle';
import styles from './BrandMark.module.css';
import { Icon } from './Icon';

export function BrandMark() {
  return (
    <span className={styles.mark}>
      <Icon name="book" size={24} />
      <span>{APP_NAME}</span>
    </span>
  );
}
