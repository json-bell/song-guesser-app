## Running the app

Install dependencies

```bash
npm i
```

First, run the development server:

```bash
npm run dev
```

And either connect to the backend

```bash
echo "NEXT_PUBLIC_API_URL=TBD" >> .env.local
```

or start the backend locally from the back-end repo and connect locally

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" >> .env.local
```
