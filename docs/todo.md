- setup refresh tokens

!!!
- Go through each controller and individually test each
- Determine the expected and intended behavior of each controller
[ ] Handle partial signup failures where the user record is created but JWT generation fails. Consider a Prisma transaction to ensure atomicity.


Bugs:
- If user attempts to sign up, and theres an error
after the record is created then client doesn't receive
token and record is created, implications is if the client
attempts sign in and bug happens then they're left on sign 
up but can't reenter credentials as record exists so you
can't create another record