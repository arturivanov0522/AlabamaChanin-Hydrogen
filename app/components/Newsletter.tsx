import {useState, FormEvent} from 'react';
import {Form} from '@remix-run/react';
import classNames from 'classnames';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('Loading');
  const [success, setSuccess] = useState(false);

  const onFormSubmit = async (event: FormEvent) => {
    // add prevent default
    event.preventDefault();
    setLoading(true);
    const res = await fetch('/subscribe', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email}),
    });

    const response = (await res.json()) as any;
    if (response.success) {
      if (response.data.is_subscribed) {
        setSuccess(true);
        setSuccessMsg('Looks like you are already subscribed.');
      } else {
        setSuccess(false);
        setSuccessMsg('Thanks for signing up!');
      }
    } else {
      setSuccess(false);
      setSuccessMsg('Sorry try another time.');
    }
    setTimeout(() => {
      setLoading(false);
    }, 3000);
  };

  return (
    <div className="text-black p-6 lg:w-[50%] max-w-[350px] w-full lg:max-w-full">
      <div className="max-w-[350px] w-full">
        {/* //sm:max-w-3xl sm:mx-auto sm:text-center */}
        <form onSubmit={onFormSubmit} className="max-w-[350px] w-full">
          <div className="relative">
            <input
              aria-label="Your email address"
              type="email"
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={classNames(
                'w-full',
                '!border-b-gray-500',
                '!border-t-transparent',
                '!border-l-transparent',
                '!border-r-transparent',
                '!rounded-none',
                'text-[1.2rem]',
                'font-normal',
                'outline-none',
                'px-0',
                '!py-[5px]',
                'md:!py-[10px]',
                'tracking-[.7px]',
                'leading-[1]',
                'uppercase',
                'font-medium',
                'text-black',
                'placeholder-black'
              )}
            />
            <button
              type="submit"
              className={classNames(
                'text-black',
                'bg-white',
                'text-[1.2rem]',
                'absolute',
                'right-0',
                'md:right-3',
                'top-1/2',
                '-translate-y-1/2',
                'md:font-normal',
                'font-medium',
              )}
            >
              Submit
            </button>
          </div>

          <div
            aria-hidden={loading ? 'false' : 'true'}
            className={loading ? `text-black text-[10px]` : `hidden`}
          >
            {successMsg}
          </div>
        </form>
      </div>
    </div>
  );
}
