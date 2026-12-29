import { ArrowIcon } from '@/components/common/ArrowIcon';
import { Button } from '@/components/common/Button';
import styles from './Hero.module.scss';

export function BudgetButton() {

    return (
        <Button
            href="/presupuesto"
            size="lg"
            variant="secondary"
            className={styles.cta}
        >
            <span className={styles.ctaLabel}>Pedir presupuesto</span>
            <span className={styles.ctaArrow} aria-hidden="true"><ArrowIcon /></span>
        </Button>
    );
}
