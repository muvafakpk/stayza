import { supabase } from './supabase.js'

export const resortColumns = 'id,place,resort_name,cost,revenue,profit,entry_date'

export function listResorts() {
  return supabase
    .from('resorts')
    .select(resortColumns)
    .order('entry_date', { ascending: false })
}

export function insertResort(values) {
  return supabase
    .from('resorts')
    .insert(values)
    .select(resortColumns)
    .single()
}

export function updateResort(id, values) {
  return supabase
    .from('resorts')
    .update(values)
    .eq('id', id)
    .select(resortColumns)
    .single()
}

export function deleteResort(id) {
  return supabase
    .from('resorts')
    .delete()
    .eq('id', id)
    .select('id')
    .single()
}
