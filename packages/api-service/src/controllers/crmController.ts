import { Request, Response } from 'express';
import axios from 'axios';
import { supabase } from '../config/database';

export const listDeals = async (req: Request, res: Response) => {
    const { domain } = req.query;

    if (!domain) {
        return res.status(400).json({ error: 'O domínio do Bitrix24 é obrigatório.' });
    }

    try {
        // TODO: Implementar lógica de renovação de token aqui no futuro
        const { data, error } = await supabase
         .from('b24_installations')
         .select('access_token')
         .eq('tenant_id', process.env.TENANT_ID)
         .single();

        if (error ||!data) {
            return res.status(404).json({ error: 'Instalação não encontrada. Por favor, autentique novamente.' });
        }

        const apiUrl = `https://${domain}/rest/crm.deal.list.json`;
        const response = await axios.get(apiUrl, {
            params: {
                auth: data.access_token,
                // CORREÇÃO: Adicionamos um array de campos que queremos buscar.
                select: ['ID', 'TITLE', 'OPPORTUNITY', 'CURRENCY_ID']
            }
        });

        res.json(response.data.result);

    } catch (error: any) { // Adicionado 'any' para melhor tratamento de erro
        // Log mais detalhado do erro da API do Bitrix24, se disponível
        if (error.response) {
            console.error('Erro na API do Bitrix24:', error.response.data);
        } else {
            console.error('Erro ao buscar negócios:', error.message);
        }
        res.status(500).json({ error: 'Falha ao buscar dados do Bitrix24.' });
    }
};