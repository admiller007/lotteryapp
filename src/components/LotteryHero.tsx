import { Heart, Sparkle } from 'lucide-react';
import styles from './LotteryHero.module.css';

interface LotteryHeroProps {
  title: string;
  description: string;
  compact?: boolean;
}

export default function LotteryHero({ title, description, compact }: LotteryHeroProps) {
  return (
    <section aria-labelledby="lottery-hero-title" className={compact ? `${styles.hero} ${styles.compact}` : styles.hero}>
      <div className={styles.copy}>
        <h1 id="lottery-hero-title" className="font-headline">{title}</h1>
        <p>{description}</p>
      </div>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.ring} />
        <div className={styles.backTicket} />
        <div className={styles.ticket}>
          <div className={styles.ticketFace}><Heart fill="currentColor" /></div>
          <div className={styles.ticketStub}><span /></div>
        </div>
        <Sparkle className={styles.sparkle} fill="currentColor" />
      </div>
    </section>
  );
}
