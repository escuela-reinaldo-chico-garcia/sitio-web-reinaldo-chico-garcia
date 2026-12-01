-- =====================================================
-- Base de datos del sitio web de la escuela
-- =====================================================

-- 1. NOTICIAS Y AVISOS
create table if not exists public.noticias (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  titulo text,
  texto text,
  tipo text default 'Noticia',
  fecha date default current_date,
  foto_url text
);

alter table public.noticias enable row level security;

drop policy if exists "Lectura publica" on public.noticias;
create policy "Lectura publica" on public.noticias
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin" on public.noticias;
create policy "Escritura admin" on public.noticias
  for all to authenticated using (true) with check (true);

-- 2. FOTOS (almacenamiento publico, maximo 2 MB, solo imagenes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Gestion fotos admin" on storage.objects;
create policy "Gestion fotos admin" on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos') with check (bucket_id = 'fotos');

-- 3. HORARIOS
create table if not exists public.horarios (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  nivel text not null,
  jornada text,
  ingreso text,
  salida text,
  orden int default 0
);

alter table public.horarios enable row level security;

drop policy if exists "Lectura publica horarios" on public.horarios;
create policy "Lectura publica horarios" on public.horarios
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin horarios" on public.horarios;
create policy "Escritura admin horarios" on public.horarios
  for all to authenticated using (true) with check (true);

insert into public.horarios (nivel, jornada, ingreso, salida, orden)
select * from (values
  ('Educación Inicial (Inicial 1 e Inicial 2)', 'Por confirmar', '07h45', 'Por confirmar', 1),
  ('Preparatoria (1.º grado)', 'Por confirmar', '07h45', 'Por confirmar', 2),
  ('Básica Elemental (2.º a 4.º)', 'Por confirmar', '07h45', 'Por confirmar', 3),
  ('Básica Media (5.º a 7.º)', 'Por confirmar', '07h45', 'Por confirmar', 4),
  ('Básica Superior (8.º a 10.º)', 'Por confirmar', '07h45', 'Por confirmar', 5)
) as v(nivel, jornada, ingreso, salida, orden)
where not exists (select 1 from public.horarios);

-- 4. CONFIGURACION (textos sueltos: matricula y nota de horarios)
create table if not exists public.configuracion (
  clave text primary key,
  valor text,
  updated_at timestamptz default now()
);

alter table public.configuracion enable row level security;

drop policy if exists "Lectura publica configuracion" on public.configuracion;
create policy "Lectura publica configuracion" on public.configuracion
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin configuracion" on public.configuracion;
create policy "Escritura admin configuracion" on public.configuracion
  for all to authenticated using (true) with check (true);

insert into public.configuracion (clave, valor) values
('horarios_nota', 'Los horarios pueden estar sujetos a cambios según las disposiciones de la institución.'),
('matricula_pasos', $$Revisar los requisitos del nivel de su hijo o hija
Llenar los formularios y reunir los documentos
Acudir al asentamiento de matrícula en las fechas y el horario establecidos
Entregar el comprobante del aporte del Comité de Padres a la tesorera, cuando se indique$$),
('matricula_fechas', $$Asentamiento de matrícula del año lectivo 2026-2027: miércoles 26 y jueves 27 de agosto, de 08:00 a 12:30.
Las fechas del próximo año lectivo se publicarán aquí cuando la dirección las confirme.$$),
('matricula_nota', $$El Comité Central de Padres de Familia dará a conocer, en un tiempo determinado, el aporte para el mantenimiento de la institución. El comprobante se entrega a la tesorera del Comité Central de Padres de Familia. Se pide puntualidad y responsabilidad en las fechas establecidas.$$)
on conflict (clave) do nothing;

-- 5. REQUISITOS DE MATRICULA (uno por nivel)
create table if not exists public.requisitos_matricula (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  nivel text not null,
  requisitos text,
  orden int default 0
);

alter table public.requisitos_matricula enable row level security;

drop policy if exists "Lectura publica requisitos" on public.requisitos_matricula;
create policy "Lectura publica requisitos" on public.requisitos_matricula
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin requisitos" on public.requisitos_matricula;
create policy "Escritura admin requisitos" on public.requisitos_matricula
  for all to authenticated using (true) with check (true);

insert into public.requisitos_matricula (nivel, requisitos, orden)
select * from (values
('Inicial 1 (grupo de 3 años)', $$Certificado de matrícula del Ministerio de Educación.
Copia de cédulas (en una sola hoja, del estudiante, de sus padres y/o representante).
Ficha de Anamnesis (solicitar a la docente) llenar la información solicitada.
Ficha de datos del estudiante: llenar la información solicitada.
Carta compromiso de la Escuela: llenar la información solicitada.
Carta de autorización para uso y difusión de imagen: llenar la información solicitada.
Planilla de luz.
Set de fotos (consultar a la docente el día del asentamiento de matrícula).
Adquirir la carpeta institucional y deben cancelar el valor de $2,00 de la carpeta.
Certificado médico auditivo y visual.$$, 1),
('Inicial 2 (grupo de 4 años)', $$Certificado de matrícula del Ministerio de Educación (solo estudiantes nuevos).
Copia de cédulas (solo estudiantes nuevos, en una sola hoja, del estudiante, de sus padres y/o representante).
Ficha de Anamnesis (solo para estudiantes nuevos) llenar la información solicitada. 
Ficha de datos del estudiante: llenar la información solicitada.
Carta compromiso de la Escuela: llenar la información solicitada.
Carta de autorización para uso y difusión de imagen: llenar la información solicitada.
Planilla de luz (solo estudiantes nuevos).
Certificado médico auditivo y visual.
Set de fotos (consultar a la docente el día del asentamiento de matrícula).
Adquirir la carpeta institucional y deben cancelar el valor de $2,00 y traer el desglose de documentos de la institución anterior (estudiantes nuevos).$$, 2),
('Preparatoria (1.er grado)', $$Certificado de matrícula del Ministerio de Educación (solo estudiantes nuevos).
Copia de cédulas (solo estudiantes nuevos, en una sola hoja, del estudiante, de sus padres y/o representante). 
Ficha de Anamnesis (solo para los estuiantes nuevos), llenar la información solicitada.
Ficha de datos del estudiante: llenar la información solicitada.
Carta compromiso de la Escuela: llenar la información solicitada.
Carta de autorización para uso y difusión de imagen: llenar la información solicitada.
Planilla de luz (solo estudiantes nuevos).
Certificado médico auditivo y visual (solo estudiantes nuevos).
Set de fotos (consultar a la docente el día del asentamiento de matrícula).
Adquirir la carpeta institucional y debe cancelar el valor $2,00 y traer el desglose de documentos de la institución anterior (estudiantes nuevos).$$, 3),
('2.º a 10.º grado de Básica', $$Ficha de datos del estudiante, con la foto actualizada y llenar la información solicitada.
Carta compromiso de la escuela y llenar la información solicitada.
Carta de autorización para uso y difusión de imagen y llenar la información solicitada.
Autorización y carnet emplasticado para la debida salida de los estudiantes. (Que se retiran solos).
Una foto tamaño carnet ACTUALIZADA.
Planilla de luz (solo estudiantes nuevos).
Copia de cédulas (solo estudiantes nuevos, en una sola hoja, del estudiante, de sus padres y/o representante).
Certificado médico auditivo y visual (solo estudiantes nuevos o quienes no hayan presentado el año anterior).
Certificado de matrícula automática de traslado (solo estudiantes nuevos).
Adquirir la carpeta institucional y debe cancelar el valor de $2,00, y traer el desglose de documentos de la institución anterior (estudiantes nuevos).$$, 4)
) as v(nivel, requisitos, orden)
where not exists (select 1 from public.requisitos_matricula);

-- 6. GALERIA
create table if not exists public.galeria (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  titulo text,
  categoria text default 'Nuestra escuela',
  foto_url text not null,
  miniatura_url text,
  fecha date default current_date
);

alter table public.galeria add column if not exists miniatura_url text;
alter table public.galeria enable row level security;

drop policy if exists "Lectura publica galeria" on public.galeria;
create policy "Lectura publica galeria" on public.galeria
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin galeria" on public.galeria;
create policy "Escritura admin galeria" on public.galeria
  for all to authenticated using (true) with check (true);

-- 7. PERSONAL (autoridades y docentes)
create table if not exists public.personal (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  nombre text not null,
  foto_url text
);

alter table public.personal enable row level security;

drop policy if exists "Lectura publica personal" on public.personal;
create policy "Lectura publica personal" on public.personal
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin personal" on public.personal;
create policy "Escritura admin personal" on public.personal
  for all to authenticated using (true) with check (true);

create table if not exists public.personal_asignaciones (
  id bigint generated always as identity primary key,
  persona_id bigint not null references public.personal(id) on delete cascade,
  grupo text not null check (grupo in ('autoridades', 'aula', 'tutores', 'areas')),
  cargo text,      -- Ej.: Directora, Cuarto A
  area text,       -- Solo docentes de área: Matemáticas
  detalle text,    -- Ej.: 8vos y 10mos
  orden int default 0
);

alter table public.personal_asignaciones enable row level security;

drop policy if exists "Lectura publica asignaciones" on public.personal_asignaciones;
create policy "Lectura publica asignaciones" on public.personal_asignaciones
  for select to anon, authenticated using (true);

drop policy if exists "Escritura admin asignaciones" on public.personal_asignaciones;
create policy "Escritura admin asignaciones" on public.personal_asignaciones
  for all to authenticated using (true) with check (true);

  -- 8. DATOS INICIALES DEL PERSONAL (año lectivo 2026-2027)
insert into public.personal (nombre)
select n from (values
  ('Mgs. Carmita Rodríguez'), ('Mgs. Verónica Toledo'), ('Mgs. Jessica Segarra'),
  ('Mgs. Nelly Bueno'), ('Lic. Carmita Chicaiza'), ('Mgs. Anita Villa'),
  ('Lic. Jessica Coronel'), ('Mgs. Cecilia Illescas'), ('Lic. Cristina Amaya'),
  ('Mgs. Fernando Vásquez'), ('Mgs. Hilda Pineda'), ('Lic. Maritza Solís'),
  ('Mgs. María José Chica'), ('Lic. Henri Solís'), ('Lic. Cristian Bueno'),
  ('Mgs. Margot Criollo'), ('Mgs. Julio Pacheco'),
  ('Mgs. Fanny Medina'), ('Mgs. Silvana Montero'), ('Mgs. Carlos Rodríguez'),
  ('Mgs. Patricia Minga'), ('Lic. Patricio Alvarracín'), ('C.P.A. Pablo Vintimilla'),
  ('Lic. Simón Toledo'), ('Lic. Paola Robles Montero'), ('Mgs. Janeth Cabrera'),
  ('Lic. Fredy Vele'), ('Mgs. Magaly Gutama'), ('Mgs. Cinthia Bonete')
) as v(n)
where not exists (select 1 from public.personal);

insert into public.personal_asignaciones (persona_id, grupo, cargo, area, detalle, orden)
select p.id, v.grupo, v.cargo, v.area, v.detalle, v.orden
from (values
  -- Docentes de aula
  ('Mgs. Carmita Rodríguez', 'aula', 'Inicial 1', null::text, null::text, 1),
  ('Mgs. Verónica Toledo', 'aula', 'Inicial 2 A', null, null, 2),
  ('Mgs. Jessica Segarra', 'aula', 'Inicial 2 B', null, null, 3),
  ('Mgs. Nelly Bueno', 'aula', 'Primero A', null, null, 4),
  ('Lic. Carmita Chicaiza', 'aula', 'Primero B', null, null, 5),
  ('Mgs. Anita Villa', 'aula', 'Segundo A', null, null, 6),
  ('Lic. Jessica Coronel', 'aula', 'Segundo B', null, null, 7),
  ('Mgs. Cecilia Illescas', 'aula', 'Tercero A', null, null, 8),
  ('Lic. Cristina Amaya', 'aula', 'Tercero B', null, null, 9),
  ('Mgs. Fernando Vásquez', 'aula', 'Cuarto A', null, null, 10),
  ('Mgs. Hilda Pineda', 'aula', 'Cuarto B', null, null, 11),
  ('Lic. Maritza Solís', 'aula', 'Quinto A', null, null, 12),
  ('Mgs. María José Chica', 'aula', 'Quinto B', null, null, 13),
  ('Lic. Henri Solís', 'aula', 'Sexto A', null, null, 14),
  ('Lic. Cristian Bueno', 'aula', 'Sexto B', null, null, 15),
  ('Mgs. Margot Criollo', 'aula', 'Séptimo A', null, null, 16),
  ('Mgs. Julio Pacheco', 'aula', 'Séptimo B', null, null, 17),
  -- Tutores de grado
  ('Mgs. Fanny Medina', 'tutores', 'Octavo A', null, null, 1),
  ('Mgs. Silvana Montero', 'tutores', 'Octavo B', null, null, 2),
  ('Mgs. Carlos Rodríguez', 'tutores', 'Noveno A', null, null, 3),
  ('Mgs. Patricia Minga', 'tutores', 'Noveno B', null, null, 4),
  ('Lic. Patricio Alvarracín', 'tutores', 'Décimo A', null, null, 5),
  ('C.P.A. Pablo Vintimilla', 'tutores', 'Décimo B', null, null, 6),
  -- Docentes de área
  ('Mgs. Fanny Medina', 'areas', null, 'Lengua y Literatura', '8vos y 10mos', 11),
  ('Mgs. Patricia Minga', 'areas', null, 'Lengua y Literatura', '9nos', 12),
  ('Mgs. Patricia Minga', 'areas', null, 'Estudios Sociales', '8vos y 9no B', 21),
  ('C.P.A. Pablo Vintimilla', 'areas', null, 'Estudios Sociales', '9no A y 10mos', 22),
  ('C.P.A. Pablo Vintimilla', 'areas', null, 'Matemáticas', '9nos', 31),
  ('Mgs. Silvana Montero', 'areas', null, 'Matemáticas', '8vos y 10mos', 32),
  ('Lic. Simón Toledo', 'areas', null, 'Ciencias Naturales', '8vos y 9nos', 41),
  ('Lic. Paola Robles Montero', 'areas', null, 'Ciencias Naturales', '10mos', 42),
  ('Mgs. Janeth Cabrera', 'areas', null, 'Inglés', '2dos, 3ros, 4tos, 5tos y 8vos', 51),
  ('Mgs. Carlos Rodríguez', 'areas', null, 'Inglés', '6tos, 7mos, 9nos y 10mos', 52),
  ('Lic. Fredy Vele', 'areas', null, 'Educación Física', '1ros a 7mos', 61),
  ('Lic. Patricio Alvarracín', 'areas', null, 'Educación Física', '8vos a 10mos', 62),
  ('Lic. Patricio Alvarracín', 'areas', null, 'Educación Cultural y Artística (ECA)', '8vos a 10mos', 71),
  ('Lic. Simón Toledo', 'areas', null, 'Orientación Vocacional y Profesional (OVP)', '8vos', 81),
  ('Mgs. Magaly Gutama', 'areas', null, 'Orientación Vocacional y Profesional (OVP)', '9nos y 10mos', 82),
  ('Lic. Simón Toledo', 'areas', null, 'Animación a la Lectura', '8vos', 91),
  ('Mgs. Cinthia Bonete', 'areas', null, 'Animación a la Lectura', '9nos y 10mos', 92)
) as v(nombre, grupo, cargo, area, detalle, orden)
join public.personal p on p.nombre = v.nombre
where not exists (select 1 from public.personal_asignaciones);

insert into public.personal_asignaciones (persona_id, grupo, cargo, orden)
select p.id, 'autoridades', 'Directora', 1
from public.personal p
where p.nombre = 'Mgs. Magaly Gutama'
  and not exists (
    select 1 from public.personal_asignaciones a
    where a.persona_id = p.id and a.grupo = 'autoridades'
  );

  -- 9. ADMINISTRADORES: solo ellos pueden escribir
create table if not exists public.administradores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  correo text,
  created_at timestamptz default now()
);

-- Sin políticas: nadie puede leerla ni escribirla desde la API
alter table public.administradores enable row level security;

create or replace function public.es_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.administradores where user_id = auth.uid());
$$;

revoke all on function public.es_admin() from public;
grant execute on function public.es_admin() to authenticated;

-- Reglas de escritura: solo administradores
drop policy if exists "Escritura admin" on public.noticias;
create policy "Escritura admin" on public.noticias
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin horarios" on public.horarios;
create policy "Escritura admin horarios" on public.horarios
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin configuracion" on public.configuracion;
create policy "Escritura admin configuracion" on public.configuracion
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin requisitos" on public.requisitos_matricula;
create policy "Escritura admin requisitos" on public.requisitos_matricula
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin galeria" on public.galeria;
create policy "Escritura admin galeria" on public.galeria
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin personal" on public.personal;
create policy "Escritura admin personal" on public.personal
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Escritura admin asignaciones" on public.personal_asignaciones;
create policy "Escritura admin asignaciones" on public.personal_asignaciones
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Fotos: solo administradores pueden subir, cambiar o borrar
drop policy if exists "Gestion fotos admin" on storage.objects;
create policy "Gestion fotos admin" on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos' and public.es_admin())
  with check (bucket_id = 'fotos' and public.es_admin());