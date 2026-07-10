import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function useCanonical() {
    const location = useLocation();

    useEffect(() => {
        const url = `https://akialex.com${location.pathname}`;

        let link = document.querySelector("link[rel='canonical']");
        if (!link) {
            link = document.createElement('link');
            link.setAttribute('rel', 'canonical');
            document.head.appendChild(link);
        }
        link.setAttribute('href', url);
    }, [location.pathname]);
}