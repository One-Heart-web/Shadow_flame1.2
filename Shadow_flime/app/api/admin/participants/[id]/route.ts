import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
export async function DELETE(_: Request, {params}:{params:{id:string}}) {
  if (!await isAdmin()) return NextResponse.json({error:"Unauthorized"},{status:401});
  const {error}=await supabaseAdmin().from("participants").delete().eq("id",params.id);
  if(error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({ok:true});
}
