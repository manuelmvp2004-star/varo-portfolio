import { RouteLink as Link } from '@/components/motion/RouteLink';
import { legalPages } from '@/components/legal/legalPages';
import { footerLinks } from '@/data/footer-links';
import { FooterWordmark } from './FooterWordmark';
import styles from './Footer.module.scss';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer id="pie-de-pagina" className={styles.footer} data-home-surface="dark">
            <div className={styles.inner}>
                <div className={styles.main}>
                    <div className={styles.brand}>
                        <FooterWordmark />
                        <p>Reformas y mantenimiento en Lucena y Córdoba.</p>
                    </div>
                    <nav className={styles.navigation} aria-label="Enlaces del pie de página">
                        {footerLinks.map(group => (
                            <div key={group.title}>
                                <h2>{group.title}</h2>
                                <ul>
                                    {group.links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
                                </ul>
                            </div>
                        ))}
                        <div>
                            <h2>Contacto</h2>
                            <ul>
                                <li><a href="tel:+34616424271">+34 616 424 271</a></li>
                                <li><a href="mailto:info@multiserviciosvaro.com">info@multiserviciosvaro.com</a></li>
                                <li><Link href="/contacto">Escríbenos</Link></li>
                                <li><Link href="/presupuesto">Pedir presupuesto</Link></li>
                            </ul>
                        </div>
                    </nav>
                </div>
                <div className={styles.bottom}>
                    <p>© {currentYear} Multiservicios Varo</p>
                    <nav className={styles.legal} aria-label="Información legal">
                        {Object.entries(legalPages).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
                    </nav>
                    <div className={styles.social}>
                        <a href="https://www.instagram.com/multiserviciosvaro/" target="_blank" rel="noopener noreferrer">Instagram</a>
                        <a href="https://www.facebook.com/profile.php?id=61596386832210" target="_blank" rel="noopener noreferrer">Facebook</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
