import { requireOwner } from "./owner";
import { logout } from "./actions";

export default async function Admin() {
  await requireOwner();
  return <>
    <h1>Signed in</h1>
    <p>Owner access verified. The dashboard is coming in Stage 6.4.</p>
    <form action={logout}><button>Sign out</button></form>
  </>;
}
