if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./serviceWorker.js')
            .then(registration => {
                console.info('PWA lista:', registration.scope);
            })
            .catch(error => {
                console.error('No se pudo registrar el service worker:', error);
            });
    });
}
