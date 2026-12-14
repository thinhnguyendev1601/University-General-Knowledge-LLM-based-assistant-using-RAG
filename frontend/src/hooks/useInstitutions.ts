import { useQuery } from '@tanstack/react-query'
import { getInstitutions } from '@/services'

/** School list for the scope picker. Rarely changes, so cache it for a while. */
export function useInstitutions() {
  const query = useQuery({
    queryKey: ['institutions'],
    queryFn: getInstitutions,
    staleTime: 10 * 60 * 1000,
  })
  return { institutions: query.data, isError: query.isError }
}
