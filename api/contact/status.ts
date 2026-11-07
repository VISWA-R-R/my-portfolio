const DESTINATION = 'viswaoff03@gmail.com';

export default function handler(_request: any, response: any) {
  const configured = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  response.status(200).json({
    configured,
    provider: configured ? 'resend' : 'none',
    destination: DESTINATION,
  });
}
