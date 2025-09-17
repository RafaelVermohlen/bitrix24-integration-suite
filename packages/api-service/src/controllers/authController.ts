import { Request, Response } from 'express';
import axios from 'axios';
import { supabase } from '../config/database';

export const redirectToBitrix24 = (req: Request, res: Response) => {
    console.log('LOG: [Iniciando redirecionamento] Recebida requisição para /auth/bitrix24');
    let bitrix24Domain = req.query.domain as string;

    if (!bitrix24Domain) {
        console.error('ERRO: Domínio do Bitrix24 não fornecido.');
        return res.status(400).send('O domínio do Bitrix24 é obrigatório.');
    }

    bitrix24Domain = bitrix24Domain.trim().replace(/\/$/, "");

    if (!bitrix24Domain.startsWith('http://') &&!bitrix24Domain.startsWith('https://')) {
        bitrix24Domain = `https://${bitrix24Domain}`;
    }

    const redirectUri = encodeURIComponent(process.env.B24_REDIRECT_URI!);
    const authUrl = `${bitrix24Domain}/oauth/authorize/?client_id=${process.env.B24_CLIENT_ID}&redirect_uri=${redirectUri}`;
    
    console.log(`LOG: Redirecionando para: ${authUrl}`);
    res.redirect(authUrl);
};

export const handleBitrix24Callback = async (req: Request, res: Response) => {
    // ESTE É O LOG MAIS IMPORTANTE. SE ELE NÃO APARECER, A ROTA NÃO FOI ACIONADA.
    console.log('LOG: A função handleBitrix24Callback foi acionada.');
    console.log('LOG: Query Params recebidos:', JSON.stringify(req.query, null, 2));

    const { code, domain, member_id } = req.query;

    if (!code) {
        console.error('ERRO: Callback recebido sem o "code" de autorização.');
        return res.status(400).send('Código de autorização não encontrado.');
    }

    try {
        const tokenUrl = `https://${domain}/oauth/token/`;
        const params = new URLSearchParams();
        params.append('grant_type', 'authorization_code');
        params.append('client_id', process.env.B24_CLIENT_ID!);
        params.append('client_secret', process.env.B24_CLIENT_SECRET!);
        params.append('code', code as string);
        params.append('redirect_uri', process.env.B24_REDIRECT_URI!);

        console.log('LOG: Enviando requisição POST para:', tokenUrl);
        const response = await axios.post(tokenUrl, params);
        const { access_token, refresh_token, expires_in } = response.data;
        console.log('LOG: Sucesso! Tokens recebidos.');

        const expiresAt = new Date(Date.now() + expires_in * 1000);

        console.log('LOG: Tentando salvar os tokens no Supabase...');
        const { error } = await supabase
        .from('b24_installations')
        .upsert({
                tenant_id: process.env.TENANT_ID,
                member_id: member_id,
                access_token: access_token,
                refresh_token: refresh_token,
                expires_at: expiresAt.toISOString(),
            }, { onConflict: 'member_id' });

        if (error) {
            console.error('ERRO: Falha ao salvar no Supabase:', error);
            throw error;
        }
        console.log('LOG: Sucesso! Tokens salvos.');

        console.log('LOG: Redirecionando para o frontend.');
        res.redirect(`http://127.0.0.1:5500/index.html?success=true&domain=${domain}`);

    } catch (error: any) {
        console.error('ERRO FATAL no bloco try-catch do callback.');
        if (error.response) {
            // Se o erro for do axios, mostrará a resposta do Bitrix24
            console.error('Detalhes do Erro (Axios):', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Detalhes do Erro (Geral):', error.message);
        }
        res.status(500).send('Falha crítica ao autenticar com o Bitrix24. Verifique os logs do servidor.');
    }
};