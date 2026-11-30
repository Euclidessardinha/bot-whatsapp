import { useEffect, useState } from 'react';
import './Informacoes.css';

import { getCurrentProfile } from '../services/authService';

import {
    getCompanyInformation,
    createCompanyInformation,
    updateCompanyInformation,
    deleteCompanyInformation,
    setCompanyInformationAvailability
} from '../services/companyInformationService';

function Informacoes() {
    const [profile, setProfile] = useState(null);
    const [companyId, setCompanyId] = useState(null);

    const [informacoes, setInformacoes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showForm, setShowForm] = useState(false);

    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        name: '',
        value: '',
        available: true
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadPage();
    }, []);

    async function loadPage() {
        try {
            setLoading(true);
            setError('');

            const currentProfile = await getCurrentProfile();

            if (!currentProfile) {
                throw new Error('Perfil do utilizador não encontrado.');
            }

            const resolvedCompanyId =
                currentProfile.company_id ||
                currentProfile.company?.id;

            if (!resolvedCompanyId) {
                throw new Error(
                    'Não foi possível identificar a empresa do utilizador.'
                );
            }

            setProfile(currentProfile);
            setCompanyId(resolvedCompanyId);

            const data = await getCompanyInformation(resolvedCompanyId);

            setInformacoes(data);
        } catch (err) {
            console.error(err);

            setError(
                err?.message ||
                'Não foi possível carregar as informações da empresa.'
            );
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setForm({
            name: '',
            value: '',
            available: true
        });

        setEditingId(null);
        setShowForm(false);
    }

    function openCreate() {
        setSuccess('');
        setError('');

        setForm({
            name: '',
            value: '',
            available: true
        });

        setEditingId(null);
        setShowForm(true);
    }

    function openEdit(information) {
        setSuccess('');
        setError('');

        setForm({
            name: information.name || '',
            value: information.value || '',
            available: information.available !== false
        });

        setEditingId(information.id);
        setShowForm(true);
    }

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!companyId) {
            setError('Empresa não identificada.');
            return;
        }

        try {
            setSaving(true);
            setError('');
            setSuccess('');

            if (editingId) {
                await updateCompanyInformation(
                    companyId,
                    editingId,
                    form
                );

                setSuccess('Informação atualizada com sucesso.');
            } else {
                await createCompanyInformation(
                    companyId,
                    form
                );

                setSuccess('Informação criada com sucesso.');
            }

            resetForm();

            const data = await getCompanyInformation(companyId);

            setInformacoes(data);
        } catch (err) {
            console.error(err);

            setError(
                err?.message ||
                'Não foi possível guardar a informação.'
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(information) {
        const confirmed = window.confirm(
            `Tem certeza que deseja apagar a informação "${information.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');
            setSuccess('');

            await deleteCompanyInformation(
                companyId,
                information.id
            );

            setInformacoes((current) =>
                current.filter(
                    (item) => item.id !== information.id
                )
            );

            setSuccess('Informação apagada com sucesso.');
        } catch (err) {
            console.error(err);

            setError(
                err?.message ||
                'Não foi possível apagar a informação.'
            );
        }
    }

    async function handleToggle(information) {
        try {
            setError('');
            setSuccess('');

            const updated =
                await setCompanyInformationAvailability(
                    companyId,
                    information.id,
                    !information.available
                );

            setInformacoes((current) =>
                current.map((item) =>
                    item.id === updated.id
                        ? updated
                        : item
                )
            );
        } catch (err) {
            console.error(err);

            setError(
                err?.message ||
                'Não foi possível alterar a disponibilidade.'
            );
        }
    }

    if (loading) {
        return (
            <div className="informacoes-page">
                <div className="informacoes-loading">
                    Carregando informações...
                </div>
            </div>
        );
    }

    return (
        <div className="informacoes-page">

            <div className="informacoes-header">
                <div>
                    <span className="informacoes-eyebrow">
                        INTELIGÊNCIA DO BOT
                    </span>

                    <h1>Informações da empresa</h1>

                    <p>
                        Cadastre informações que o bot pode consultar
                        para responder aos seus clientes.
                    </p>
                </div>

                {!showForm && (
                    <button
                        type="button"
                        className="informacoes-primary-button"
                        onClick={openCreate}
                    >
                        + Nova informação
                    </button>
                )}
            </div>

            {error && (
                <div className="informacoes-alert informacoes-alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="informacoes-alert informacoes-alert-success">
                    {success}
                </div>
            )}

            {showForm && (
                <div className="informacoes-form-card">

                    <div className="informacoes-form-header">
                        <div>
                            <h2>
                                {editingId
                                    ? 'Editar informação'
                                    : 'Nova informação'}
                            </h2>

                            <p>
                                Defina uma informação que a empresa
                                quer disponibilizar ao bot.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="informacoes-field">
                            <label htmlFor="name">
                                Nome da informação
                            </label>

                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Ex.: Entrega"
                                required
                            />

                            <span>
                                Use um nome simples que represente
                                aquilo que o cliente pode perguntar.
                            </span>
                        </div>

                        <div className="informacoes-field">
                            <label htmlFor="value">
                                Valor / resposta
                            </label>

                            <textarea
                                id="value"
                                name="value"
                                value={form.value}
                                onChange={handleChange}
                                placeholder="Ex.: Fazemos entregas em Maputo e Matola."
                                rows={5}
                                required
                            />
                        </div>

                        <label className="informacoes-checkbox">
                            <input
                                type="checkbox"
                                name="available"
                                checked={form.available}
                                onChange={handleChange}
                            />

                            <span>
                                <strong>
                                    Disponível para o bot
                                </strong>

                                <small>
                                    Quando desativada, esta informação
                                    não deverá ser utilizada pelo bot.
                                </small>
                            </span>
                        </label>

                        <div className="informacoes-form-actions">

                            <button
                                type="button"
                                className="informacoes-secondary-button"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="informacoes-primary-button"
                                disabled={saving}
                            >
                                {saving
                                    ? 'A guardar...'
                                    : editingId
                                        ? 'Guardar alterações'
                                        : 'Criar informação'}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {!showForm && (
                <div className="informacoes-content">

                    <div className="informacoes-section-heading">
                        <div>
                            <h2>
                                Informações cadastradas
                            </h2>

                            <span>
                                {informacoes.length}{' '}
                                {informacoes.length === 1
                                    ? 'informação'
                                    : 'informações'}
                            </span>
                        </div>
                    </div>

                    {informacoes.length === 0 ? (
                        <div className="informacoes-empty">

                            <div className="informacoes-empty-icon">
                                💡
                            </div>

                            <h3>
                                Nenhuma informação cadastrada
                            </h3>

                            <p>
                                Cadastre informações como entrega,
                                pagamentos, horário de atendimento,
                                localização, políticas da empresa
                                ou qualquer outro dado que o bot
                                precise conhecer.
                            </p>

                            <button
                                type="button"
                                className="informacoes-primary-button"
                                onClick={openCreate}
                            >
                                + Criar primeira informação
                            </button>

                        </div>
                    ) : (
                        <div className="informacoes-list">

                            {informacoes.map((information) => (
                                <div
                                    className={`informacao-card ${
                                        information.available
                                            ? ''
                                            : 'informacao-card-disabled'
                                    }`}
                                    key={information.id}
                                >

                                    <div className="informacao-card-top">

                                        <div className="informacao-card-title">
                                            <div className="informacao-icon">
                                                💡
                                            </div>

                                            <div>
                                                <h3>
                                                    {information.name}
                                                </h3>

                                                <span
                                                    className={
                                                        information.available
                                                            ? 'informacao-status available'
                                                            : 'informacao-status unavailable'
                                                    }
                                                >
                                                    {information.available
                                                        ? 'Disponível para o bot'
                                                        : 'Desativada'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="informacao-actions">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleToggle(
                                                        information
                                                    )
                                                }
                                                title={
                                                    information.available
                                                        ? 'Desativar'
                                                        : 'Ativar'
                                                }
                                            >
                                                {information.available
                                                    ? '⏸'
                                                    : '▶'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEdit(
                                                        information
                                                    )
                                                }
                                                title="Editar"
                                            >
                                                ✏️
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(
                                                        information
                                                    )
                                                }
                                                title="Apagar"
                                            >
                                                🗑️
                                            </button>

                                        </div>

                                    </div>

                                    <div className="informacao-card-value">
                                        {information.value}
                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </div>
            )}

        </div>
    );
}

export default Informacoes;