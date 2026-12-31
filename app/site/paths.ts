export function profileURL(name:string, preview=false) {
  return (preview ? "/admin/profile-file/" : "/profile-file/") + name;
}
