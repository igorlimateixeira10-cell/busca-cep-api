document.addEventListener("DOMContentLoaded", () => {
    const cepInput = document.getElementById('cep');
    const form = document.getElementById('userform');
    const btn = document.getElementById('btn-salvar');
    const toast = document.getElementById('toast');

    function showToast(message, color) {
        toast.textContent = message;
        toast.style.background = color;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 3000);
    }

    async function buscarCEP() {
        const cep = cepInput.value.replace(/\D/g, '');
        if (cep.length === 8) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Buscando...';
            try {
                const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
                const data = await response.json();
                if (!data.erro) {
                    document.getElementById('rua').value = data.logradouro || '';
                    document.getElementById('bairro').value = data.bairro || '';
                    document.getElementById('cidade').value = data.localidade || '';
                    localStorage.setItem('userData', JSON.stringify({ cep: cepInput.value, rua: data.logradouro, bairro: data.bairro, cidade: data.localidade }));
                    return true;
                } else {
                    limparCamposEndereco();
                    showToast("CEP não encontrado!", "#ef4444");
                    return false;
                }
            } catch (error) { limparCamposEndereco(); showToast("Erro de conexão!", "#ef4444"); return false; }
            finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Salvar Dados'; }
        }
        return false;
    }

    function limparCamposEndereco() {
        document.getElementById('rua').value = '';
        document.getElementById('bairro').value = '';
        document.getElementById('cidade').value = '';
        localStorage.removeItem('userData');
    }

    cepInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length > 5) v = v.substring(0, 5) + '-' + v.substring(5, 8);
        e.target.value = v;
        if (v.length === 0) limparCamposEndereco();
    });

    cepInput.addEventListener('blur', buscarCEP);
    cepInput.addEventListener('change', buscarCEP);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cepLimpo = cepInput.value.replace(/\D/g, '');
        if (cepLimpo.length !== 8) { showToast("CEP inválido!", "#ef4444"); return; }
        if (document.getElementById('rua').value === '') { const s = await buscarCEP(); if (!s) return; }
        showToast("Dados salvos com sucesso!", "#22c55e");
    });

    const saved = JSON.parse(localStorage.getItem('userData'));
    if (saved) {
        cepInput.value = saved.cep || '';
        document.getElementById('rua').value = saved.rua || '';
        document.getElementById('bairro').value = saved.bairro || '';
        document.getElementById('cidade').value = saved.cidade || '';
    }
});