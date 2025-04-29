import { useState, FormEvent } from "react";
import { Form } from '@remix-run/react';

export function Newsletter() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('Loading');
    const [success, setSuccess] = useState(false);

    const onFormSubmit = async(event: FormEvent) => {
        // add prevent default
        event.preventDefault()
        setLoading(true);
        const res = await fetch('/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        const response = await res.json() as any;
        if (response.success) {
            if (response.data.is_subscribed) {
                setSuccess(true);
                setSuccessMsg('Looks like you are already subscribed.')
            } else {
                setSuccess(false);
                setSuccessMsg('Thanks for signing up!')
            }
        } else {
            setSuccess(false);
            setSuccessMsg('Sorry try another time.')
        }
        setTimeout(() => {
          setLoading(false)
        }, 3000)
    }
  
    return (
      <div className="text-black p-6 md:w-[40%]">
        <div className="max-w-3xl mx-auto text-center">
          <form onSubmit={onFormSubmit}>
            <div className="relative">
              <input
                aria-label="Your email address"
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="newsletter-input"
              />
              <button type="submit" className="text-black bg-white text-[1.2rem] newsletter-btn">
                Submit
              </button>
            </div>

            <div
              aria-hidden={loading ? 'false' : 'true'}
              className={loading ? `text-black text-[10px]`: `hidden`}
            >
              {successMsg}
            </div>
          </form>
        </div>
      </div>
    );
}