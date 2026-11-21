import { useEffect, useRef, useState } from 'react';
import '../styles/ContactForm.css';

type FormState = 'idle' | 'loading' | 'success' | 'error';

const FORMSPREE_ID = import.meta.env.PUBLIC_FORMSPREE_ID || 'your_formspree_id';

const EMPTY_FORM = {
  nombre: '',
  whatsapp: '',
  email: '',
  servicio: '',
  modalidad: 'Online',
  mensaje: '',
};

export default function ContactForm() {
  const [state, setState] = useState<FormState>('idle');
  const [form, setForm] = useState(EMPTY_FORM);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const formEl = formRef.current;
    if (!formEl) return;

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap<Element, { hasInteracted: boolean; hasBlurred: boolean }>();
    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: Element | undefined;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node: Element) => {
      const copy = node.cloneNode(true) as Element;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy
        .querySelectorAll('[role="img"][aria-label]')
        .forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
      return (copy.textContent || '').replace(/\s+/g, ' ').trim();
    };

    const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    const syncAria = (el: EventTarget | null, announce = false) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) {
        return;
      }

      const invalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback');

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    const updateFallbackState = (
      input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
      announce = false,
    ) => {
      const isValid = input.validity.valid;
      input.classList.toggle('user-invalid-fallback', !isValid);
      input.classList.toggle('user-valid-fallback', isValid);
      syncAria(input, announce);
    };

    formEl.querySelectorAll('input, select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    const onBlur = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
        return;
      }
      if (!supportsUserInvalid) {
        const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(target, st);
        if (st.hasInteracted) updateFallbackState(target, true);
        return;
      }
      syncAria(target, true);
    };

    const onInput = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
        return;
      }
      if (!supportsUserInvalid) {
        const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(target, st);
        if (st.hasBlurred) updateFallbackState(target, false);
        return;
      }
      if (target.hasAttribute('aria-invalid')) syncAria(target, false);
    };

    const onChange = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
        return;
      }
      if (!supportsUserInvalid) {
        const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(target, st);
        if (st.hasBlurred) updateFallbackState(target, true);
        return;
      }
      syncAria(target, true);
    };

    const onInvalid = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
        return;
      }
      announced.add(target);
      if (!supportsUserInvalid) {
        dirtyState.set(target, { hasInteracted: true, hasBlurred: true });
        updateFallbackState(target, false);
        return;
      }
      syncAria(target, false);
    };

    const onReset = () => {
      setTimeout(() => {
        formEl.querySelectorAll('input, select, textarea').forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el, false);
        });
      });
    };

    formEl.addEventListener('blur', onBlur, true);
    formEl.addEventListener('input', onInput);
    formEl.addEventListener('change', onChange, true);
    formEl.addEventListener('invalid', onInvalid, true);
    formEl.addEventListener('reset', onReset, true);

    return () => {
      clearTimeout(announceTimer);
      announcer.remove();
      formEl.removeEventListener('blur', onBlur, true);
      formEl.removeEventListener('input', onInput);
      formEl.removeEventListener('change', onChange, true);
      formEl.removeEventListener('invalid', onInvalid, true);
      formEl.removeEventListener('reset', onReset, true);
    };
  }, [state]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (FORMSPREE_ID === 'your_formspree_id') {
      setState('error');
      return;
    }

    setState('loading');
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setState('success');
        setForm(EMPTY_FORM);
      } else {
        setState('error');
      }
    } catch {
      setState('error');
    }
  };

  return (
    <section id="contacto" className="contact-section">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-copy">
            <p className="contact-copy__eyebrow">Agenda y consultas</p>
            <h2 className="contact-copy__title">
              Coordina tu sesión, taller o asesoría
            </h2>
            <p className="contact-copy__text">
              Completa el formulario y recibirás respuesta directa al correo o WhatsApp en menos de 24 horas hábiles.
            </p>

            <dl className="contact-details">
              <div className="contact-details__item">
                <dt>Ubicación</dt>
                <dd>Maitencillo / La Laguna de Zapallar, Chile (Presencial y Online)</dd>
              </div>
              <div className="contact-details__item">
                <dt>Correo directo</dt>
                <dd>
                  <a href="mailto:roblesjose01@gmail.com">roblesjose01@gmail.com</a>
                </dd>
              </div>
              <div className="contact-details__item">
                <dt>WhatsApp</dt>
                <dd>
                  <a href="tel:+56973945766">+56 9 7394 5766</a>
                </dd>
              </div>
              <div className="contact-details__item">
                <dt>Instagram</dt>
                <dd>
                  <a
                    href="https://www.instagram.com/psicodeportejose/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @psicodeportejose
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="contact-card">
            {state === 'success' ? (
              <div className="contact-success">
                <span className="contact-success__badge">Enviado</span>
                <h3 className="contact-success__title">Solicitud recibida</h3>
                <p className="contact-success__text">
                  Gracias por escribir. José Tomás se pondrá en contacto contigo dentro de las próximas 24 horas hábiles.
                </p>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => setState('idle')}
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="contact-form">
                <h3 className="contact-form__title">Formulario de contacto</h3>
                <p className="contact-form__intro">
                  Los campos marcados con * son obligatorios.
                </p>

                <div className="contact-form__row">
                  <div className="contact-field">
                    <label htmlFor="nombre" className="contact-field__label">
                      Nombre completo *
                    </label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.nombre}
                      onChange={handleChange}
                      placeholder="Camila Rojas"
                      data-error="nombre-error"
                      className="contact-field__input"
                    />
                    <div id="nombre-error" className="contact-field__error">
                      <span role="img" aria-label="Error">✕</span> Ingresa tu nombre y apellido.
                    </div>
                  </div>

                  <div className="contact-field">
                    <label htmlFor="whatsapp" className="contact-field__label">
                      WhatsApp *
                    </label>
                    <span id="whatsapp-hint" className="contact-field__hint">
                      Formato: +56 9 XXXX XXXX
                    </span>
                    <input
                      id="whatsapp"
                      name="whatsapp"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={form.whatsapp}
                      onChange={handleChange}
                      placeholder="+56 9 7394 5766"
                      aria-describedby="whatsapp-hint"
                      data-error="whatsapp-error"
                      className="contact-field__input"
                    />
                    <div id="whatsapp-error" className="contact-field__error">
                      <span role="img" aria-label="Error">✕</span> Ingresa un número de teléfono válido.
                    </div>
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="email" className="contact-field__label">
                    Correo electrónico *
                  </label>
                  <span id="email-hint" className="contact-field__hint">
                    Formato: tu@correo.com
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="tu@correo.com"
                    aria-describedby="email-hint"
                    data-error="email-error"
                    className="contact-field__input"
                  />
                  <div id="email-error" className="contact-field__error">
                    <span role="img" aria-label="Error">✕</span> Ingresa un correo en formato tu@correo.com.
                  </div>
                </div>

                <div className="contact-form__row">
                  <div className="contact-field">
                    <label htmlFor="servicio" className="contact-field__label">
                      Servicio de interés *
                    </label>
                    <select
                      id="servicio"
                      name="servicio"
                      required
                      value={form.servicio}
                      onChange={handleChange}
                      data-error="servicio-error"
                      className="contact-field__input"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Sesión individual">Sesión individual (Deportiva / Clínica)</option>
                      <option value="Taller para club o equipo">Taller para club o equipo</option>
                      <option value="Charla o asesoría para padres">Charla o asesoría para padres</option>
                      <option value="Team Building outdoor">Team Building y coaching outdoor</option>
                      <option value="Otro">Otro</option>
                    </select>
                    <div id="servicio-error" className="contact-field__error">
                      <span role="img" aria-label="Error">✕</span> Selecciona un servicio de la lista.
                    </div>
                  </div>

                  <div className="contact-field">
                    <label htmlFor="modalidad" className="contact-field__label">
                      Modalidad preferida
                    </label>
                    <select
                      id="modalidad"
                      name="modalidad"
                      value={form.modalidad}
                      onChange={handleChange}
                      className="contact-field__input"
                    >
                      <option value="Online">Online</option>
                      <option value="Presencial (Maitencillo / Zapallar)">
                        Presencial (Maitencillo / Zapallar)
                      </option>
                      <option value="Por definir">Por definir</option>
                    </select>
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="mensaje" className="contact-field__label">
                    Cuéntame brevemente tu objetivo o consulta
                  </label>
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows={4}
                    value={form.mensaje}
                    onChange={handleChange}
                    placeholder="Deporte o contexto, disponibilidad horaria o dudas iniciales..."
                    className="contact-field__input contact-field__textarea"
                  />
                </div>

                {state === 'error' && (
                  <p className="contact-form__status-error" role="alert">
                    <span role="img" aria-label="Error">✕</span>{' '}
                    {FORMSPREE_ID === 'your_formspree_id'
                      ? 'Formulario pendiente de activar con Formspree. Escribe directo a roblesjose01@gmail.com o al +56 9 7394 5766.'
                      : 'No se pudo enviar el mensaje. Intenta otra vez o escribe a roblesjose01@gmail.com.'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={state === 'loading'}
                  className="btn btn--primary contact-submit"
                >
                  {state === 'loading' ? 'Enviando...' : 'Enviar solicitud'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
