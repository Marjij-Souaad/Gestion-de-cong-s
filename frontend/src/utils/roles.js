// Mappe le rôle renvoyé par le backend (enum RoleUtilisateur : EMPLOYE, CHEF_SERVICE,
// RH, ADMIN) vers le "rôle de route" utilisé côté frontend (employe | chef | rh),
// qui pilote le layout, la sidebar et les libellés (voir data/navigation.js).

export const routeRoleByBackendRole = {
  EMPLOYE: 'employe',
  CHEF_SERVICE: 'chef',
  RH: 'rh',
  ADMIN: 'rh',
}

export const basePathByRouteRole = {
  employe: '/app/employe',
  chef: '/app/chef',
  rh: '/app/rh',
}

export function toRouteRole(backendRole) {
  return routeRoleByBackendRole[backendRole] || 'employe'
}

export function basePathFor(backendRole) {
  return basePathByRouteRole[toRouteRole(backendRole)]
}
