## Packages
framer-motion | Smooth animations for question transitions and results
clsx | Utility for conditional classes
tailwind-merge | Utility for merging tailwind classes

## Notes
- Quiz state (answers, timer) will be managed in the Quiz page component to persist during the session.
- Student name is stored in sessionStorage to persist across refreshes if needed, but primarily passed from Home.
- Results are displayed immediately after submission using the mutation response.
