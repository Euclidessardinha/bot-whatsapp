import { supabase } from '../lib/supabase';

/**
 * =====================================================
 * COMPANY INFORMATION SERVICE
 * =====================================================
 *
 * Toda operação é obrigatoriamente limitada ao companyId
 * da empresa autenticada.
 *
 * A interface nunca deve decidir qual empresa pode acessar.
 * O companyId deve vir do profile autenticado.
 */

export async function getCompanyInformation(companyId) {
    if (!companyId) {
        throw new Error('companyId é obrigatório.');
    }

    const { data, error } = await supabase
        .from('company_information')
        .select(`
            id,
            company_id,
            name,
            value,
            available,
            created_at
        `)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Erro ao buscar informações da empresa:', error);
        throw error;
    }

    return data || [];
}

export async function createCompanyInformation(companyId, information) {
    if (!companyId) {
        throw new Error('companyId é obrigatório.');
    }

    const name = String(information?.name || '').trim();
    const value = String(information?.value || '').trim();

    if (!name) {
        throw new Error('O nome da informação é obrigatório.');
    }

    if (!value) {
        throw new Error('O valor da informação é obrigatório.');
    }

    const { data, error } = await supabase
        .from('company_information')
        .insert({
            company_id: companyId,
            name,
            value,
            available: information?.available !== false
        })
        .select(`
            id,
            company_id,
            name,
            value,
            available,
            created_at
        `)
        .single();

    if (error) {
        console.error('Erro ao criar informação da empresa:', error);
        throw error;
    }

    return data;
}

export async function updateCompanyInformation(
    companyId,
    informationId,
    information
) {
    if (!companyId) {
        throw new Error('companyId é obrigatório.');
    }

    if (!informationId) {
        throw new Error('informationId é obrigatório.');
    }

    const name = String(information?.name || '').trim();
    const value = String(information?.value || '').trim();

    if (!name) {
        throw new Error('O nome da informação é obrigatório.');
    }

    if (!value) {
        throw new Error('O valor da informação é obrigatório.');
    }

    const { data, error } = await supabase
        .from('company_information')
        .update({
            name,
            value,
            available: information?.available !== false
        })
        .eq('id', informationId)
        .eq('company_id', companyId)
        .select(`
            id,
            company_id,
            name,
            value,
            available,
            created_at
        `)
        .single();

    if (error) {
        console.error('Erro ao atualizar informação da empresa:', error);
        throw error;
    }

    return data;
}

export async function deleteCompanyInformation(companyId, informationId) {
    if (!companyId) {
        throw new Error('companyId é obrigatório.');
    }

    if (!informationId) {
        throw new Error('informationId é obrigatório.');
    }

    const { error } = await supabase
        .from('company_information')
        .delete()
        .eq('id', informationId)
        .eq('company_id', companyId);

    if (error) {
        console.error('Erro ao apagar informação da empresa:', error);
        throw error;
    }

    return true;
}

export async function setCompanyInformationAvailability(
    companyId,
    informationId,
    available
) {
    if (!companyId) {
        throw new Error('companyId é obrigatório.');
    }

    if (!informationId) {
        throw new Error('informationId é obrigatório.');
    }

    const { data, error } = await supabase
        .from('company_information')
        .update({
            available: Boolean(available)
        })
        .eq('id', informationId)
        .eq('company_id', companyId)
        .select(`
            id,
            company_id,
            name,
            value,
            available,
            created_at
        `)
        .single();

    if (error) {
        console.error(
            'Erro ao alterar disponibilidade da informação:',
            error
        );
        throw error;
    }

    return data;
}