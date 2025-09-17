document.addEventListener('DOMContentLoaded', () => {
    const connectBtn = document.getElementById('connect-btn');
    const getDealsBtn = document.getElementById('get-deals-btn');
    const domainInput = document.getElementById('domain');
    const dealsList = document.getElementById('deals-list');
    const authSection = document.getElementById('auth-section');
    const dataSection = document.getElementById('data-section');

    const urlParams = new URLSearchParams(window.location.search);
    const isSuccess = urlParams.get('success');
    const domain = urlParams.get('domain');

    if (isSuccess && domain) {
        authSection.style.display = 'none';
        dataSection.style.display = 'block';
        localStorage.setItem('b24_domain', domain);
    }

    connectBtn.addEventListener('click', () => {
        const domainValue = domainInput.value.trim();
        if (domainValue) {
            // Redireciona para a nossa API, que então redirecionará para o Bitrix24
            window.location.href = `https://bitrix-dev.local:3000/auth/bitrix24?domain=${domainValue}`;
        } else {
            alert('Por favor, insira seu domínio do Bitrix24.');
        }
    });

    getDealsBtn.addEventListener('click', async () => {
        const storedDomain = localStorage.getItem('b24_domain');
        if (!storedDomain) {
            alert('Domínio não encontrado. Por favor, reconecte.');
            return;
        }

        try {
            const response = await fetch(`https://bitrix-dev.local:3000/api/v1/crm/deals?domain=${storedDomain}`);
            if (!response.ok) {
                throw new Error('Falha ao buscar dados.');
            }
            const deals = await response.json();

            dealsList.innerHTML = ''; // Limpa a lista
            if (deals.length === 0) {
                dealsList.innerHTML = '<li>Nenhum negócio encontrado.</li>';
            } else {
                deals.forEach(deal => {
                    const li = document.createElement('li');
                    li.textContent = `ID: ${deal.ID}, Título: ${deal.TITLE}, Valor: ${deal.OPPORTUNITY}`;
                    dealsList.appendChild(li);
                });
            }
        } catch (error) {
            console.error(error);
            alert('Ocorreu um erro ao buscar os negócios.');
        }
    });
});